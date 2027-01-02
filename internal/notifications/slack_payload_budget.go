package notifications

import (
	"fmt"
	"strings"
	"unicode/utf8"
)

// Slack Incoming Webhooks reject a whole Block Kit payload with HTTP 400
// (invalid_blocks) when any block breaks its documented text length, element
// count, or non-empty requirement. The notification queue settles HTTP 400 as
// a terminal rejected failure that retries cannot fix.
//
// Limits follow Slack's Block Kit reference (counted in Unicode code points):
//   - top-level blocks / attachment blocks: max 50
//   - header text: non-empty, max 150
//   - section text: non-empty, max 3,000
//   - section fields: max 10 items, each non-empty, max 2,000
//   - context elements: max 10 items, each text object non-empty, max 3,000
//   - top-level fallback text: max 40,000
const (
	slackBlocksLimit           = 50
	slackHeaderTextLimit       = 150
	slackSectionTextLimit      = 3000
	slackSectionFieldsLimit    = 10
	slackSectionFieldTextLimit = 2000
	slackContextElementsLimit  = 10
	slackContextTextLimit      = 3000
	slackActionsElementsLimit  = 25
	slackButtonTextLimit       = 75
	slackTextLimit             = 40000
	slackTruncationMarker      = "…"
	slackGroupedOmissionBuffer = 40
)

// slackTextSize is the length of text once the template has escaped it.
func slackTextSize(text string) int { return utf8.RuneCountInString(slackText(text)) }

// slackGroupedMessage builds the section text of a grouped Slack firing alert
// within Slack's 3,000-character section.text limit. When every alert line fits
// it returns the ordinary multi-line format unchanged; otherwise it keeps as
// many whole alert lines as fit and states how many were left out.
func slackGroupedMessage(primary string, total int, others []string) string {
	return fitGroupedAlertLines(primary, total, others, slackSectionTextLimit, slackGroupedOmissionBuffer, slackTruncationMarker, "\n\n", "\n", "\n", slackTextSize)
}

// fitGroupedAlertLines builds a grouped firing alert summary within limit
// Unicode code points, keeping whole alert lines and stating how many were
// omitted when the full list exceeds limit. headerSep joins the primary alert
// to the count, colonSuffix follows the colon before the first entry, itemSep
// joins entries, and size measures text as the service will receive it.
func fitGroupedAlertLines(primary string, total int, others []string, limit, omissionBuffer int, marker, headerSep, colonSuffix, itemSep string, size func(string) int) string {
	omissionHead := fmt.Sprintf("%s%s:%s", headerSep, moreAlerts(total-1), colonSuffix)
	head := primary + omissionHead
	full := head + strings.Join(others, itemSep)
	if size(full) <= limit {
		return full
	}

	maxPrimary := max(limit-size(omissionHead)-omissionBuffer, 0)
	if size(primary) > maxPrimary {
		full := primary
		for keep := maxPrimary; size(primary) > maxPrimary; {
			primary, _ = truncateWebhookText(full, keep, marker)
			keep = keep * maxPrimary / max(size(primary), maxPrimary+1)
		}
		head = primary + omissionHead
	}

	used := size(head) + omissionBuffer
	var b strings.Builder
	b.WriteString(head)
	shown := 0
	for _, line := range others {
		cost := size(line)
		if shown > 0 {
			cost += len(itemSep)
		}
		if used+cost > limit {
			break
		}
		if shown > 0 {
			b.WriteString(itemSep)
		}
		b.WriteString(line)
		used += cost
		shown++
	}
	if shown > 0 {
		b.WriteString(itemSep)
	}
	fmt.Fprintf(&b, "… and %d more not shown", len(others)-shown)
	return b.String()
}

// slackGroupedResolvedMessage builds the section text of a grouped Slack
// recovery notification within Slack's 3,000-character section.text limit.
// When every entry fits it returns the ordinary semicolon-separated list
// unchanged; otherwise it keeps whole entries and states how many were omitted.
func slackGroupedResolvedMessage(verb string, total int, entries []string) string {
	return fitGroupedResolvedEntries(verb, total, entries, slackSectionTextLimit, slackGroupedOmissionBuffer, slackTextSize)
}

// fitGroupedResolvedEntries builds a semicolon-separated grouped recovery
// summary within limit Unicode code points, keeping whole entries and stating
// how many were omitted when the full list exceeds limit.
func fitGroupedResolvedEntries(verb string, total int, entries []string, limit, omissionBuffer int, size func(string) int) string {
	head := fmt.Sprintf("%d alerts %s: ", total, verb)
	full := head + strings.Join(entries, "; ")
	if size(full) <= limit {
		return full
	}

	used := size(head) + omissionBuffer
	var b strings.Builder
	b.WriteString(head)
	shown := 0
	for _, entry := range entries {
		cost := size(entry)
		if shown > 0 {
			cost += 2 // "; "
		}
		if used+cost > limit {
			break
		}
		if shown > 0 {
			b.WriteString("; ")
		}
		b.WriteString(entry)
		used += cost
		shown++
	}
	if shown > 0 {
		b.WriteString("; ")
	}
	fmt.Fprintf(&b, "… and %d more not shown", len(entries)-shown)
	return b.String()
}

// fitSlackPayload returns a rendered Slack webhook JSON body that Slack's
// Block Kit validator can accept. It bounds block counts, text object lengths,
// field/context element counts, and drops empty text objects or empty blocks
// that would otherwise fail with HTTP 400 invalid_blocks.
//
// A JSON body that already satisfies Slack's limits, or a non-object body, is
// returned unchanged byte for byte so valid custom templates stay intact.
func fitSlackPayload(payload []byte) []byte {
	body, ok := decodeWebhookJSONBody(payload)
	if !ok {
		return payload
	}

	changed := false
	if text, ok := body["text"].(string); ok {
		if cut, truncated := truncateSlackText(text, slackTextLimit); truncated {
			body["text"], changed = cut, true
		}
	}
	changed = fitSlackBlocksField(body) || changed
	if rawAtts, exists := body["attachments"]; exists {
		if _, ok := rawAtts.([]any); !ok {
			delete(body, "attachments")
			changed = true
		} else if _, attChanged := fitWebhookObjectListKey(body, "attachments", 0, false, true, func(att map[string]any) (bool, bool) {
			return true, fitSlackBlocksField(att)
		}); attChanged {
			changed = true
		}
	}
	// Ensure top-level text is non-empty whenever no blocks or renderable
	// attachments exist so Slack does not reject the payload with no_text.
	if !hasSlackRenderableContent(body) {
		if text, _ := body["text"].(string); strings.TrimSpace(text) == "" {
			body["text"], changed = "Pulse Alert", true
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

func fitSlackBlocksField(container map[string]any) bool {
	rawBlocks, exists := container["blocks"]
	if !exists {
		return false
	}
	if _, ok := rawBlocks.([]any); !ok {
		delete(container, "blocks")
		return true
	}
	_, changed := fitWebhookObjectListKey(container, "blocks", slackBlocksLimit, false, true, fitSlackBlock)
	return changed
}

func hasSlackRenderableContent(body map[string]any) bool {
	if _, hasBlocks := body["blocks"]; hasBlocks {
		return true
	}
	attachments, _ := body["attachments"].([]any)
	for _, rawAtt := range attachments {
		att, ok := rawAtt.(map[string]any)
		if !ok {
			continue
		}
		if _, hasBlocks := att["blocks"]; hasBlocks {
			return true
		}
		if fields, ok := att["fields"].([]any); ok && len(fields) > 0 {
			return true
		}
		for _, key := range []string{"text", "fallback", "pretext", "title"} {
			if value, _ := att[key].(string); strings.TrimSpace(value) != "" {
				return true
			}
		}
	}
	return false
}

func isSlackContextTextElement(obj map[string]any) bool {
	elemType, _ := obj["type"].(string)
	_, hasTextKey := obj["text"]
	return elemType == "mrkdwn" || elemType == "plain_text" || hasTextKey
}

func fitSlackPlainTextObject(obj map[string]any, limit int) (bool, bool) {
	valid, changed := fitSlackTextObject(obj, limit)
	if !valid {
		return false, true
	}
	if t, _ := obj["type"].(string); t != "plain_text" {
		obj["type"] = "plain_text"
		changed = true
	}
	if _, hasVerbatim := obj["verbatim"]; hasVerbatim {
		delete(obj, "verbatim")
		changed = true
	}
	return true, changed
}

func fitSlackBlock(block map[string]any) (keep bool, changed bool) {
	switch block["type"] {
	case "header":
		textObj, ok := block["text"].(map[string]any)
		if !ok {
			return false, true
		}
		return fitSlackPlainTextObject(textObj, slackHeaderTextLimit)

	case "section":
		hasValidText := false
		if rawText, exists := block["text"]; exists {
			if textObj, ok := rawText.(map[string]any); ok {
				valid, textChanged := fitSlackTextObject(textObj, slackSectionTextLimit)
				changed = changed || textChanged || !valid
				if valid {
					hasValidText = true
				} else {
					delete(block, "text")
				}
			} else {
				delete(block, "text")
				changed = true
			}
		}
		hasValidFields := false
		if rawFields, exists := block["fields"]; exists {
			if _, ok := rawFields.([]any); !ok {
				delete(block, "fields")
				changed = true
			} else {
				nonEmpty, fieldsChanged := fitWebhookObjectListKey(block, "fields", slackSectionFieldsLimit, false, true, func(obj map[string]any) (bool, bool) {
					return fitSlackTextObject(obj, slackSectionFieldTextLimit)
				})
				hasValidFields, changed = nonEmpty, changed || fieldsChanged
			}
		}
		if rawAcc, exists := block["accessory"]; exists {
			if acc, ok := rawAcc.(map[string]any); ok {
				keepAcc, accChanged := fitSlackInteractiveElement(acc)
				changed = changed || accChanged
				if !keepAcc {
					delete(block, "accessory")
					changed = true
				}
			} else if rawAcc == nil {
				delete(block, "accessory")
				changed = true
			}
		}
		return hasValidText || hasValidFields, changed || (!hasValidText && !hasValidFields)

	case "actions":
		if _, ok := block["elements"].([]any); !ok {
			return false, true
		}
		return fitWebhookObjectListKey(block, "elements", slackActionsElementsLimit, false, true, fitSlackInteractiveElement)

	case "context":
		if _, ok := block["elements"].([]any); !ok {
			return false, true
		}
		return fitWebhookObjectListKey(block, "elements", slackContextElementsLimit, false, true, func(obj map[string]any) (bool, bool) {
			if !isSlackContextTextElement(obj) {
				return true, false
			}
			return fitSlackTextObject(obj, slackContextTextLimit)
		})

	default:
		return true, false
	}
}

func fitSlackInteractiveElement(elem map[string]any) (bool, bool) {
	if elemType, _ := elem["type"].(string); elemType != "button" {
		return true, false
	}
	if rawURL, hasURL := elem["url"]; hasURL {
		if u, ok := rawURL.(string); !ok || !isValidPagerDutyHTTPURL(u) {
			return false, true
		}
	}
	textObj, ok := elem["text"].(map[string]any)
	if !ok {
		return false, true
	}
	return fitSlackPlainTextObject(textObj, slackButtonTextLimit)
}

func fitSlackTextObject(obj map[string]any, limit int) (valid bool, changed bool) {
	rawText, exists := obj["text"]
	if !exists || rawText == nil {
		return false, true
	}
	text, ok := rawText.(string)
	if !ok {
		return true, false
	}
	if strings.TrimSpace(text) == "" {
		return false, true
	}
	if cut, truncated := truncateSlackText(text, limit); truncated {
		obj["text"] = cut
		return true, true
	}
	return true, false
}

// truncateSlackText cuts text to at most limit Unicode code points, ending
// with an ellipsis when anything was removed. It never splits a UTF-8 sequence.
func truncateSlackText(text string, limit int) (string, bool) {
	cut, truncated := truncateWebhookText(text, limit, slackTruncationMarker)
	if !truncated {
		return cut, false
	}
	// Do not leave half of an escaped character, such as "&am", before the marker.
	body := strings.TrimSuffix(cut, slackTruncationMarker)
	if i := strings.LastIndexByte(body, '&'); i >= 0 {
		for _, entity := range []string{"&amp;", "&lt;", "&gt;"} {
			if tail := body[i:]; len(tail) < len(entity) && strings.HasPrefix(entity, tail) {
				return body[:i] + slackTruncationMarker, true
			}
		}
	}
	return cut, true
}

// truncateWebhookText cuts text to at most limit Unicode code points, ending
// with marker when anything was removed. It never splits a UTF-8 sequence.
func truncateWebhookText(text string, limit int, marker string) (string, bool) {
	if len(text) <= limit || utf8.RuneCountInString(text) <= limit {
		return text, false
	}
	markerLen := utf8.RuneCountInString(marker)
	keep := limit
	appendMarker := limit > markerLen
	if appendMarker {
		keep = limit - markerLen
	}
	end := 0
	for i := 0; i < keep && end < len(text); i++ {
		_, size := utf8.DecodeRuneInString(text[end:])
		end += size
	}
	if !appendMarker {
		return text[:end], true
	}
	trimmed := strings.TrimRight(text[:end], " \t\r\n,")
	if trimmed == "" {
		trimmed = text[:end]
	}
	return trimmed + marker, true
}
