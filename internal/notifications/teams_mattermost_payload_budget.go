package notifications

import (
	"bytes"
	"encoding/json"
	"strings"
	"unicode/utf8"
)

// Microsoft Teams incoming webhooks (both MessageCard and Adaptive Card /
// Workflows) enforce a 28 KB (28,672-byte) payload ceiling and reject
// OpenUri / Action.OpenUrl entries whose URL is blank or not HTTP(S) with
// HTTP 400/413. Mattermost enforces model.POST_MESSAGE_MAX_RUNES_V2 (16,383
// Unicode code points) and requires non-empty text or attachments. Gotify
// requires a non-empty message string (binding:"required"). The notification
// queue settles HTTP 400/413 as terminal rejected failures that retries cannot
// fix.
const (
	teamsPayloadByteLimit          = 28 * 1024
	teamsGroupedMessageLimit       = 16000
	teamsGroupedOmissionBuffer     = 40
	teamsDefaultSummary            = "Pulse Alert"
	mattermostTextRuneLimit        = 16383
	mattermostGroupedMessageLimit  = 14000
	mattermostGroupedOmissionSpare = 40
	gotifyDefaultMessage           = "Pulse Alert"
	webhookBudgetTruncationMarker  = "…"
)

// teamsGroupedMessage builds a grouped firing alert summary sized to leave
// comfortable headroom inside Microsoft Teams' 28 KB webhook payload limit.
func teamsGroupedMessage(primary string, total int, others []string) string {
	return fitGroupedAlertLines(primary, total, others, teamsGroupedMessageLimit, teamsGroupedOmissionBuffer, webhookBudgetTruncationMarker, "\n\n", "\n\n", "\n\n", chatTextSize)
}

// teamsGroupedResolvedMessage builds a grouped resolved summary for Teams
// within teamsGroupedMessageLimit code points, keeping whole entries.
func teamsGroupedResolvedMessage(verb string, total int, entries []string) string {
	return fitGroupedResolvedEntries(verb, total, entries, teamsGroupedMessageLimit, teamsGroupedOmissionBuffer, chatTextSize)
}

// mattermostGroupedMessage builds a grouped firing alert summary sized to leave
// room for the built-in Markdown table and header inside Mattermost's
// 16,383-rune post limit.
func mattermostGroupedMessage(primary string, total int, others []string) string {
	return fitGroupedAlertLines(primary, total, others, mattermostGroupedMessageLimit, mattermostGroupedOmissionSpare, webhookBudgetTruncationMarker, "\n\n", "\n", "\n", chatTextSize)
}

// mattermostGroupedResolvedMessage builds a grouped resolved summary for
// Mattermost within mattermostGroupedMessageLimit code points.
func mattermostGroupedResolvedMessage(verb string, total int, entries []string) string {
	return fitGroupedResolvedEntries(verb, total, entries, mattermostGroupedMessageLimit, mattermostGroupedOmissionSpare, chatTextSize)
}

// fitTeamsPayload returns a rendered Microsoft Teams MessageCard JSON body
// that Teams can accept:
//
//   - OpenUri potentialAction targets without a valid http(s) uri are dropped;
//     OpenUri actions with no valid targets are dropped; empty potentialAction
//     arrays are removed.
//   - summary is guaranteed non-empty when text is also empty.
//   - Total serialized UTF-8 byte length is kept within Microsoft Teams' 28 KB
//     (28,672-byte) payload ceiling by shrinking long text fields first and
//     trimming excess facts/sections only if needed.
//
// A JSON body that already satisfies these rules, or a non-object body, is
// returned unchanged byte for byte.
func fitTeamsPayload(payload []byte) []byte {
	return fitTeamsJSONPayload(payload, sanitizeTeamsMessageCard, shrinkTeamsMessageCardToByteLimit)
}

func fitTeamsJSONPayload(payload []byte, sanitize func(map[string]any) bool, shrink func(map[string]any, int)) []byte {
	body, ok := decodeWebhookJSONBody(payload)
	if !ok {
		return payload
	}
	changed := sanitize(body)
	if !changed && len(payload) <= teamsPayloadByteLimit {
		return payload
	}
	encoded, ok := encodeWebhookJSONBody(body)
	if !ok {
		return payload
	}
	if len(encoded) <= teamsPayloadByteLimit {
		return encoded
	}
	shrink(body, teamsPayloadByteLimit)
	if encoded, ok = encodeWebhookJSONBody(body); ok {
		return encoded
	}
	return payload
}

func sanitizeTeamsMessageCard(body map[string]any) bool {
	_, changed := fitWebhookObjectListKey(body, "potentialAction", 0, false, true, func(actionObj map[string]any) (bool, bool) {
		if actionType, _ := actionObj["@type"].(string); !strings.EqualFold(actionType, "OpenUri") {
			return true, false
		}
		if _, ok := actionObj["targets"].([]any); !ok {
			return false, true
		}
		nonEmpty, targetsChanged := fitWebhookObjectListKey(actionObj, "targets", 0, true, true, func(target map[string]any) (bool, bool) {
			uri, ok := target["uri"].(string)
			return ok && isValidPagerDutyHTTPURL(uri), false
		})
		return nonEmpty, targetsChanged
	})
	if summary, _ := body["summary"].(string); strings.TrimSpace(summary) == "" {
		if text, _ := body["text"].(string); strings.TrimSpace(text) == "" {
			body["summary"] = teamsDefaultSummary
			changed = true
		}
	}
	return changed
}

type webhookStringFieldRef struct {
	get func() string
	set func(string)
}

func appendWebhookStringRef(refs []webhookStringFieldRef, obj map[string]any, keys ...string) []webhookStringFieldRef {
	for _, key := range keys {
		if _, ok := obj[key].(string); ok {
			k := key
			refs = append(refs, webhookStringFieldRef{
				get: func() string { v, _ := obj[k].(string); return v },
				set: func(v string) { obj[k] = v },
			})
		}
	}
	return refs
}

func appendWebhookFactValueRefs(refs []webhookStringFieldRef, obj map[string]any) []webhookStringFieldRef {
	facts, _ := obj["facts"].([]any)
	for _, rawFact := range facts {
		if fact, ok := rawFact.(map[string]any); ok {
			refs = appendWebhookStringRef(refs, fact, "value")
		}
	}
	return refs
}

func collectTeamsMessageCardStringFields(body map[string]any) []webhookStringFieldRef {
	var refs []webhookStringFieldRef
	if sections, ok := body["sections"].([]any); ok {
		for _, rawSec := range sections {
			if sec, ok := rawSec.(map[string]any); ok {
				refs = appendWebhookStringRef(refs, sec, "activitySubtitle", "text", "activityTitle")
				refs = appendWebhookFactValueRefs(refs, sec)
			}
		}
	}
	return appendWebhookStringRef(refs, body, "text", "summary")
}

func trimWebhookContainerTailToByteLimit(body, owner map[string]any, arrayKey string, minKeep, limit int) bool {
	items, ok := owner[arrayKey].([]any)
	if !ok {
		return false
	}
	for i := len(items) - 1; i >= 0; i-- {
		if item, ok := items[i].(map[string]any); ok {
			if facts, ok := item["facts"].([]any); ok {
				for len(facts) > 0 {
					facts = facts[:len(facts)-1]
					if len(facts) == 0 {
						delete(item, "facts")
					} else {
						item["facts"] = facts
					}
					if encoded, ok := encodeWebhookJSONBody(body); ok && len(encoded) <= limit {
						return true
					}
				}
			}
		}
		if i > minKeep {
			items = items[:i]
			owner[arrayKey] = items
			if encoded, ok := encodeWebhookJSONBody(body); ok && len(encoded) <= limit {
				return true
			}
		}
	}
	return false
}

func shrinkTeamsMessageCardToByteLimit(body map[string]any, limit int) {
	shrinkWebhookBodyStringsToByteLimit(body, collectTeamsMessageCardStringFields(body), limit)
	if encoded, ok := encodeWebhookJSONBody(body); ok && len(encoded) <= limit {
		return
	}
	if trimWebhookContainerTailToByteLimit(body, body, "sections", 0, limit) {
		return
	}
	shrinkWebhookBodyStringsToByteLimit(body, collectTeamsMessageCardStringFields(body), limit)
}

// fitTeamsAdaptivePayload returns a rendered Microsoft Teams Adaptive Card
// (Message/Workflows) JSON body that Teams can accept:
//
//   - Action.OpenUrl entries (in card actions or body ActionSet elements)
//     without a valid http(s) url are dropped, and empty actions arrays are
//     removed.
//   - Total serialized UTF-8 byte length is kept within Microsoft Teams' 28 KB
//     (28,672-byte) payload ceiling by shrinking long TextBlock / FactSet text
//     fields first and trimming trailing elements only if needed.
//
// A JSON body that already satisfies these rules, or a non-object body, is
// returned unchanged byte for byte.
func fitTeamsAdaptivePayload(payload []byte) []byte {
	return fitTeamsJSONPayload(payload, sanitizeTeamsAdaptiveBody, shrinkTeamsAdaptiveToByteLimit)
}

func collectAdaptiveCardObjects(body map[string]any) []map[string]any {
	var cards []map[string]any
	if cardType, _ := body["type"].(string); strings.EqualFold(cardType, "AdaptiveCard") {
		cards = append(cards, body)
	}
	if attachments, ok := body["attachments"].([]any); ok {
		for _, rawAtt := range attachments {
			att, ok := rawAtt.(map[string]any)
			if !ok {
				continue
			}
			if content, ok := att["content"].(map[string]any); ok {
				cards = append(cards, content)
			}
		}
	}
	return cards
}

const maxAdaptiveCardWalkDepth = 8

func walkAdaptiveCard(card map[string]any, depth int, sanitize bool, visit func(map[string]any)) bool {
	if depth > maxAdaptiveCardWalkDepth {
		return false
	}
	changed := false
	if sanitize {
		changed = sanitizeAdaptiveCardActions(card)
	}
	var walkElements func(container map[string]any, key string, d int)
	var walkShowCards func(container map[string]any, d int)
	walkShowCards = func(container map[string]any, d int) {
		if d > maxAdaptiveCardWalkDepth {
			return
		}
		actions, _ := container["actions"].([]any)
		for _, rawAction := range actions {
			if actionObj, ok := rawAction.(map[string]any); ok {
				if t, _ := actionObj["type"].(string); strings.EqualFold(t, "Action.ShowCard") {
					if subCard, ok := actionObj["card"].(map[string]any); ok {
						changed = walkAdaptiveCard(subCard, d+1, sanitize, visit) || changed
					}
				}
			}
		}
	}
	walkElements = func(container map[string]any, key string, d int) {
		if d > maxAdaptiveCardWalkDepth {
			return
		}
		if !sanitize {
			elems, _ := container[key].([]any)
			for _, raw := range elems {
				if el, ok := raw.(map[string]any); ok {
					visit(el)
					walkShowCards(el, d+1)
					walkElements(el, "items", d+1)
					walkElements(el, "columns", d+1)
				}
			}
			return
		}
		_, c := fitWebhookObjectListKey(container, key, 0, false, false, func(el map[string]any) (bool, bool) {
			elChanged := false
			if t, _ := el["type"].(string); strings.EqualFold(t, "ActionSet") {
				elChanged = sanitizeAdaptiveCardActions(el)
				if _, hasActions := el["actions"]; !hasActions {
					return false, true
				}
			}
			before := changed
			changed = false
			walkShowCards(el, d+1)
			walkElements(el, "items", d+1)
			walkElements(el, "columns", d+1)
			elChanged = elChanged || changed
			changed = before || elChanged
			return true, elChanged
		})
		changed = changed || c
	}
	walkElements(card, "body", depth+1)
	walkShowCards(card, depth+1)
	return changed
}

func sanitizeTeamsAdaptiveBody(body map[string]any) bool {
	changed := false
	for _, card := range collectAdaptiveCardObjects(body) {
		changed = walkAdaptiveCard(card, 0, true, nil) || changed
	}
	return changed
}

func sanitizeAdaptiveCardActions(container map[string]any) bool {
	_, changed := fitWebhookObjectListKey(container, "actions", 0, false, true, func(actionObj map[string]any) (bool, bool) {
		if t, _ := actionObj["type"].(string); strings.EqualFold(t, "Action.OpenUrl") {
			rawURL, ok := actionObj["url"].(string)
			return ok && isValidPagerDutyHTTPURL(rawURL), false
		}
		return true, false
	})
	return changed
}

func collectTeamsAdaptiveStringFields(body map[string]any) []webhookStringFieldRef {
	var refs []webhookStringFieldRef
	for _, card := range collectAdaptiveCardObjects(body) {
		walkAdaptiveCard(card, 0, false, func(el map[string]any) {
			refs = appendWebhookStringRef(refs, el, "text")
			refs = appendWebhookFactValueRefs(refs, el)
		})
	}
	return refs
}

func shrinkTeamsAdaptiveToByteLimit(body map[string]any, limit int) {
	shrinkWebhookBodyStringsToByteLimit(body, collectTeamsAdaptiveStringFields(body), limit)
	if encoded, ok := encodeWebhookJSONBody(body); ok && len(encoded) <= limit {
		return
	}
	for _, card := range collectAdaptiveCardObjects(body) {
		if trimWebhookContainerTailToByteLimit(body, card, "body", 1, limit) {
			return
		}
	}
	shrinkWebhookBodyStringsToByteLimit(body, collectTeamsAdaptiveStringFields(body), limit)
}

// shrinkWebhookBodyStringsToByteLimit shrinks the longest string fields in
// body using exact binary search on the longest field until the encoded JSON
// fits within limit bytes (or no shrinkable text remains).
func shrinkWebhookBodyStringsToByteLimit(body map[string]any, fields []webhookStringFieldRef, limit int) {
	for range 2*len(fields) + 4 {
		encoded, ok := encodeWebhookJSONBody(body)
		if !ok || len(encoded) <= limit {
			return
		}
		bestIdx, bestRunes := -1, 0
		for i, ref := range fields {
			if n := utf8.RuneCountInString(ref.get()); n > bestRunes {
				bestRunes, bestIdx = n, i
			}
		}
		if bestIdx < 0 || bestRunes <= 1 {
			return
		}
		ref := fields[bestIdx]
		original := ref.get()

		ref.set(webhookBudgetTruncationMarker)
		minEncoded, ok := encodeWebhookJSONBody(body)
		if !ok {
			ref.set(original)
			return
		}
		if len(minEncoded) > limit {
			if bestRunes > 64 {
				cut, _ := truncateWebhookText(original, 64, webhookBudgetTruncationMarker)
				ref.set(cut)
			}
			continue
		}

		lo, hi, bestFit := 1, bestRunes, webhookBudgetTruncationMarker
		for lo <= hi {
			mid := lo + (hi-lo)/2
			candidate, _ := truncateWebhookText(original, mid, webhookBudgetTruncationMarker)
			ref.set(candidate)
			trial, ok := encodeWebhookJSONBody(body)
			if !ok {
				ref.set(original)
				return
			}
			if len(trial) <= limit {
				bestFit, lo = candidate, mid+1
			} else {
				hi = mid - 1
			}
		}
		ref.set(bestFit)
		return
	}
}

// fitMattermostPayload returns a rendered Mattermost incoming webhook JSON body
// within Mattermost's 16,383-rune post limit (model.POST_MESSAGE_MAX_RUNES_V2)
// and with non-empty text when no renderable attachments are present. A JSON
// body that already qualifies, or a non-object body, is returned unchanged byte
// for byte.
func fitMattermostPayload(payload []byte) []byte {
	body, ok := decodeWebhookJSONBody(payload)
	if !ok {
		return payload
	}
	changed := fitWebhookStringField(body, "text", mattermostTextRuneLimit)
	hasRenderable := false
	fitKeys := func(obj map[string]any, keys ...string) {
		for _, k := range keys {
			changed = fitWebhookStringField(obj, k, mattermostTextRuneLimit) || changed
			if val, _ := obj[k].(string); strings.TrimSpace(val) != "" {
				hasRenderable = true
			}
		}
	}
	if attachments, ok := body["attachments"].([]any); ok {
		for _, rawAtt := range attachments {
			att, ok := rawAtt.(map[string]any)
			if !ok {
				continue
			}
			fitKeys(att, "text", "fallback", "pretext", "title")
			if fields, ok := att["fields"].([]any); ok {
				for _, rawField := range fields {
					if f, ok := rawField.(map[string]any); ok {
						fitKeys(f, "title", "value")
					}
				}
			}
		}
	}
	if !hasRenderable {
		if text, _ := body["text"].(string); strings.TrimSpace(text) == "" {
			body["text"] = teamsDefaultSummary
			changed = true
		}
	}
	if !changed {
		return payload
	}
	if encoded, ok := encodeWebhookJSONBody(body); ok {
		return encoded
	}
	return payload
}

// fitGotifyPayload ensures a Gotify JSON body always carries a non-empty
// message string, since Gotify's POST /message endpoint binds message as
// required and rejects blank messages with HTTP 400. A JSON body that already
// carries a non-empty message, or a non-object body, is returned unchanged byte
// for byte.
func fitGotifyPayload(payload []byte) []byte {
	body, ok := decodeWebhookJSONBody(payload)
	if !ok {
		return payload
	}
	if msg, ok := body["message"].(string); ok && strings.TrimSpace(msg) != "" {
		return payload
	}
	fallback := gotifyDefaultMessage
	if title, ok := body["title"].(string); ok && strings.TrimSpace(title) != "" {
		fallback = strings.TrimSpace(title)
	}
	body["message"] = fallback
	if encoded, ok := encodeWebhookJSONBody(body); ok {
		return encoded
	}
	return payload
}

// connectWiseSummaryLimit is the longest ticket summary ConnectWise accepts.
const connectWiseSummaryLimit = 100

// fitConnectWisePayload shortens a ticket summary ConnectWise would refuse. The
// built-in description still names the client, resource and node in full. A
// body with a shorter summary is returned unchanged byte for byte.
func fitConnectWisePayload(payload []byte) []byte {
	body, ok := decodeWebhookJSONBody(payload)
	if !ok || !fitWebhookStringField(body, "summary", connectWiseSummaryLimit) {
		return payload
	}
	if encoded, ok := encodeWebhookJSONBody(body); ok {
		return encoded
	}
	return payload
}

func fitWebhookStringField(obj map[string]any, key string, limit int) bool {
	text, ok := obj[key].(string)
	if !ok {
		return false
	}
	cut, truncated := truncateWebhookText(text, limit, webhookBudgetTruncationMarker)
	if truncated {
		obj[key] = cut
	}
	return truncated
}

func fitWebhookOptionalHTTPURL(obj map[string]any, key string) bool {
	raw, exists := obj[key]
	if !exists {
		return false
	}
	if s, ok := raw.(string); !ok || !isValidPagerDutyHTTPURL(s) {
		delete(obj, key)
		return true
	}
	return false
}

func fitWebhookObjectList(items []any, maxItems int, dropNonMap bool, fit func(map[string]any) (bool, bool)) ([]any, bool) {
	kept, changed := make([]any, 0, len(items)), false
	for _, raw := range items {
		obj, ok := raw.(map[string]any)
		if !ok {
			if dropNonMap {
				changed = true
			} else {
				kept = append(kept, raw)
			}
			continue
		}
		keep, itemChanged := fit(obj)
		changed = changed || itemChanged || !keep
		if keep {
			kept = append(kept, obj)
		}
	}
	if maxItems > 0 && len(kept) > maxItems {
		kept, changed = kept[:maxItems], true
	}
	return kept, changed
}

func fitWebhookObjectListKey(container map[string]any, key string, maxItems int, dropNonMap, deleteEmpty bool, fit func(map[string]any) (bool, bool)) (bool, bool) {
	raw, exists := container[key]
	if !exists {
		return false, false
	}
	items, ok := raw.([]any)
	if !ok {
		if raw == nil {
			delete(container, key)
			return false, true
		}
		return false, false
	}
	if len(items) == 0 {
		if deleteEmpty {
			delete(container, key)
			return false, true
		}
		return false, false
	}
	kept, changed := fitWebhookObjectList(items, maxItems, dropNonMap, fit)
	if len(kept) == 0 {
		if deleteEmpty || changed {
			delete(container, key)
			return false, true
		}
		return false, false
	}
	if changed {
		container[key] = kept
	}
	return true, changed
}

func decodeWebhookJSONBody(payload []byte) (map[string]any, bool) {
	decoder := json.NewDecoder(bytes.NewReader(payload))
	decoder.UseNumber()
	var body map[string]any
	if err := decoder.Decode(&body); err != nil || body == nil {
		return nil, false
	}
	return body, true
}

func encodeWebhookJSONBody(body map[string]any) ([]byte, bool) {
	var buf bytes.Buffer
	encoder := json.NewEncoder(&buf)
	encoder.SetEscapeHTML(false)
	if err := encoder.Encode(body); err != nil {
		return nil, false
	}
	return bytes.TrimRight(buf.Bytes(), "\n"), true
}
