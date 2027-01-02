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
			body["text"] = cut
			changed = true
		}
	}

	if fitSlackBlocksField(body) {
		changed = true
	}

	if rawAttachments, hasAttachments := body["attachments"]; hasAttachments {
		if attachments, ok := rawAttachments.([]any); ok {
			for _, rawAtt := range attachments {
				if att, ok := rawAtt.(map[string]any); ok && fitSlackBlocksField(att) {
					changed = true
				}
			}
			if len(attachments) == 0 {
				delete(body, "attachments")
				changed = true
			}
		} else {
			delete(body, "attachments")
			changed = true
		}
	}

	// If fitting left no blocks or renderable attachments, ensure top-level
	// text is non-empty so Slack does not reject the payload with no_text.
	if changed && !hasSlackRenderableContent(body) {
		if text, _ := body["text"].(string); strings.TrimSpace(text) == "" {
			body["text"] = "Pulse Alert"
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
	blocks, ok := rawBlocks.([]any)
	if !ok {
		delete(container, "blocks")
		return true
	}
	fitted, changed := fitSlackBlocks(blocks)
	if !changed {
		return false
	}
	if len(fitted) == 0 {
		delete(container, "blocks")
	} else {
		container["blocks"] = fitted
	}
	return true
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

func fitSlackBlocks(blocks []any) ([]any, bool) {
	if len(blocks) == 0 {
		return blocks, true
	}

	changed := false
	kept := make([]any, 0, len(blocks))
	for _, raw := range blocks {
		block, ok := raw.(map[string]any)
		if !ok {
			kept = append(kept, raw)
			continue
		}
		keep, blockChanged := fitSlackBlock(block)
		changed = changed || blockChanged || !keep
		if keep {
			kept = append(kept, block)
		}
	}
	if len(kept) > slackBlocksLimit {
		kept = kept[:slackBlocksLimit]
		changed = true
	}
	return kept, changed
}

func fitSlackObjectList(items []any, maxItems, textLimit int, shouldFitText func(map[string]any) bool) ([]any, bool) {
	changed := false
	kept := make([]any, 0, len(items))
	for _, raw := range items {
		obj, ok := raw.(map[string]any)
		if !ok {
			kept = append(kept, raw)
			continue
		}
		if shouldFitText != nil && !shouldFitText(obj) {
			kept = append(kept, obj)
			continue
		}
		valid, itemChanged := fitSlackTextObject(obj, textLimit)
		changed = changed || itemChanged || !valid
		if valid {
			kept = append(kept, obj)
		}
	}
	if len(kept) > maxItems {
		kept = kept[:maxItems]
		changed = true
	}
	return kept, changed
}

func isSlackContextTextElement(obj map[string]any) bool {
	elemType, _ := obj["type"].(string)
	_, hasTextKey := obj["text"]
	return elemType == "mrkdwn" || elemType == "plain_text" || hasTextKey
}

func fitSlackBlock(block map[string]any) (keep bool, changed bool) {
	switch block["type"] {
	case "header":
		textObj, ok := block["text"].(map[string]any)
		if !ok {
			return false, true
		}
		valid, textChanged := fitSlackTextObject(textObj, slackHeaderTextLimit)
		if !valid {
			return false, true
		}
		if t, _ := textObj["type"].(string); t != "plain_text" {
			textObj["type"] = "plain_text"
			textChanged = true
		}
		if _, hasVerbatim := textObj["verbatim"]; hasVerbatim {
			delete(textObj, "verbatim")
			textChanged = true
		}
		return true, textChanged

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
			if fields, ok := rawFields.([]any); ok {
				keptFields, fieldsChanged := fitSlackObjectList(fields, slackSectionFieldsLimit, slackSectionFieldTextLimit, nil)
				changed = changed || fieldsChanged
				if len(keptFields) == 0 {
					delete(block, "fields")
					changed = true
				} else {
					if len(keptFields) != len(fields) {
						block["fields"] = keptFields
						changed = true
					}
					hasValidFields = true
				}
			} else {
				delete(block, "fields")
				changed = true
			}
		}
		return hasValidText || hasValidFields, changed || (!hasValidText && !hasValidFields)

	case "context":
		elements, ok := block["elements"].([]any)
		if !ok {
			return false, true
		}
		keptElements, elemsChanged := fitSlackObjectList(elements, slackContextElementsLimit, slackContextTextLimit, isSlackContextTextElement)
		if len(keptElements) == 0 {
			return false, true
		}
		if len(keptElements) != len(elements) {
			block["elements"] = keptElements
			elemsChanged = true
		}
		return true, elemsChanged

	default:
		return true, false
	}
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
