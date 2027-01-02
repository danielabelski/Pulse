package notifications

import (
	"strings"
	"unicode/utf8"
)

// Discord rejects a whole webhook message with HTTP 400 when any embed breaks
// one of its documented limits. The queue records that as a rejected,
// terminal delivery, so nothing reaches the channel and a retry cannot help.
// These limits come from Discord's message and embed reference; character
// counts are Unicode code points.
const (
	discordUsernameLimit         = 80
	discordContentLimit          = 2000
	discordEmbedsLimit           = 10
	discordEmbedTitleLimit       = 256
	discordEmbedDescriptionLimit = 4096
	discordEmbedFieldsLimit      = 25
	discordFieldNameLimit        = 256
	discordFieldValueLimit       = 1024
	discordFooterTextLimit       = 2048
	discordAuthorNameLimit       = 256
	// The title, description, field names and values, footer text and author
	// names of every embed in one message together share this budget.
	discordMessageEmbedTextLimit = 6000
)

// discordGroupedOmissionReserve leaves room for the omission note below at any
// realistic group size.
const discordGroupedOmissionReserve = 40

// Fit whole recovery entries after accounting for Discord's text escaping.
// The final embed limiter cannot tell where one recovery ends and another starts.
func discordGroupedResolvedMessage(verb string, total int, entries []string) string {
	return fitGroupedResolvedEntries(verb, total, entries, discordEmbedDescriptionLimit, discordGroupedOmissionReserve, chatTextSize)
}

// discordGroupedMessage builds the embed description of a grouped Discord
// alert: the primary message, the group size and one line per other alert.
// When every line fits within the description limit the text is unchanged.
// Otherwise it lists as many whole lines as fit and states how many were left
// out, so the recipient knows the message is partial and the count still
// covers the whole group. The other alerts stay in Pulse's alert list.
func discordGroupedMessage(primary string, total int, others []string) string {
	return fitGroupedAlertLines(primary, total, others, discordEmbedDescriptionLimit, discordGroupedOmissionReserve, webhookBudgetTruncationMarker, " | ", " ", ", ", chatTextSize)
}

// fitDiscordPayload returns a rendered Discord webhook body that Discord can
// accept. Empty fields, blank footer/author labels, invalid embed timestamps,
// and oversized text/usernames are rejected otherwise and reach nobody.
// A body that is already within limits, or that is not a JSON object, is
// returned unchanged byte for byte, so custom templates that Discord already
// accepts are left exactly as the user wrote them.
func fitDiscordPayload(payload []byte) []byte {
	message, ok := decodeWebhookJSONBody(payload)
	if !ok {
		return payload
	}

	changed := fitWebhookStringField(message, "username", discordUsernameLimit)
	changed = fitWebhookStringField(message, "content", discordContentLimit) || changed

	hasEmbeds, embedsChanged := fitWebhookObjectListKey(message, "embeds", discordEmbedsLimit, false, false, func(embed map[string]any) (bool, bool) {
		c := fitDiscordEmbed(embed)
		return isDiscordEmbedRenderable(embed), c
	})
	changed = embedsChanged || changed
	if hasEmbeds {
		if embeds, ok := message["embeds"].([]any); ok {
			if fitted, ok := fitDiscordMessageEmbedText(embeds); ok {
				message["embeds"] = fitted
				changed = true
			}
		}
	} else if content, _ := message["content"].(string); strings.TrimSpace(content) == "" {
		message["content"] = teamsDefaultSummary
		changed = true
	}

	if !changed {
		return payload
	}
	if encoded, ok := encodeWebhookJSONBody(message); ok {
		return encoded
	}
	return payload
}

func fitDiscordEmbed(embed map[string]any) bool {
	changed := fitWebhookStringField(embed, "title", discordEmbedTitleLimit)
	changed = fitWebhookStringField(embed, "description", discordEmbedDescriptionLimit) || changed
	changed = fitWebhookOptionalHTTPURL(embed, "url") || changed
	changed = fitDiscordSubObject(embed, "footer", "text", discordFooterTextLimit, "icon_url") || changed
	changed = fitDiscordSubObject(embed, "author", "name", discordAuthorNameLimit, "url", "icon_url") || changed
	changed = fitDiscordSubObject(embed, "thumbnail", "url", 0) || changed
	changed = fitDiscordSubObject(embed, "image", "url", 0) || changed
	changed = fitWebhookRFC3339Timestamp(embed, "timestamp") || changed
	_, fieldsChanged := fitWebhookObjectListKey(embed, "fields", discordEmbedFieldsLimit, false, false, func(field map[string]any) (bool, bool) {
		if discordFieldTextEmpty(field["name"]) || discordFieldTextEmpty(field["value"]) {
			return false, true
		}
		c := fitWebhookStringField(field, "name", discordFieldNameLimit)
		c = fitWebhookStringField(field, "value", discordFieldValueLimit) || c
		return true, c
	})
	return fieldsChanged || changed
}

// fitDiscordSubObject validates an embed sub-object (footer, author, thumbnail,
// or image). When limit == 0, requiredKey must be a valid HTTP(S) URL; when
// limit > 0, requiredKey must be a non-empty text field bounded to limit runes
// and optional urlKeys must be valid HTTP(S) URLs if present.
func fitDiscordSubObject(embed map[string]any, key, requiredKey string, limit int, urlKeys ...string) bool {
	raw, exists := embed[key]
	if !exists {
		return false
	}
	obj, ok := raw.(map[string]any)
	if !ok {
		if raw == nil {
			delete(embed, key)
			return true
		}
		return false
	}
	if limit == 0 {
		if u, ok := obj[requiredKey].(string); !ok || !isValidPagerDutyHTTPURL(u) {
			delete(embed, key)
			return true
		}
		return false
	}
	if discordFieldTextEmpty(obj[requiredKey]) {
		delete(embed, key)
		return true
	}
	changed := fitWebhookStringField(obj, requiredKey, limit)
	for _, urlKey := range urlKeys {
		changed = fitWebhookOptionalHTTPURL(obj, urlKey) || changed
	}
	return changed
}

func isDiscordEmbedRenderable(embed map[string]any) bool {
	for _, key := range []string{"title", "description"} {
		if v, exists := embed[key]; exists && !discordFieldTextEmpty(v) {
			return true
		}
	}
	if fields, ok := embed["fields"].([]any); ok && len(fields) > 0 {
		return true
	}
	for _, key := range []string{"footer", "author", "image", "thumbnail"} {
		if _, exists := embed[key]; exists {
			return true
		}
	}
	return false
}

// discordFieldTextEmpty reports a field name or value that Discord rejects as
// missing. Non-string values (a number from a custom template, say) are left
// for Discord to judge.
func discordFieldTextEmpty(value any) bool {
	if value == nil {
		return true
	}
	text, ok := value.(string)
	return ok && strings.TrimSpace(text) == ""
}

// fitDiscordMessageEmbedText keeps the combined embed text within Discord's
// per-message budget. Descriptions carry the variable alert list, so they are
// shortened first, from the last embed back; trailing fields go only if that
// is not enough, and trailing embeds only after that. A single embed always
// fits once its description and fields are gone, because its title, footer
// and author are each already capped.
func fitDiscordMessageEmbedText(embeds []any) ([]any, bool) {
	over := discordEmbedTextLength(embeds) - discordMessageEmbedTextLimit
	if over <= 0 {
		return embeds, false
	}
	for i := len(embeds) - 1; i >= 0 && over > 0; i-- {
		embed, ok := embeds[i].(map[string]any)
		if !ok {
			continue
		}
		description, ok := embed["description"].(string)
		if !ok {
			continue
		}
		length := utf8.RuneCountInString(description)
		keep := length - over
		if keep <= utf8.RuneCountInString(webhookBudgetTruncationMarker) {
			delete(embed, "description")
			over -= length
			continue
		}
		embed["description"], _ = truncateWebhookText(description, keep, webhookBudgetTruncationMarker)
		over -= length - utf8.RuneCountInString(embed["description"].(string))
	}
	for i := len(embeds) - 1; i >= 0 && over > 0; i-- {
		embed, ok := embeds[i].(map[string]any)
		if !ok {
			continue
		}
		fields, ok := embed["fields"].([]any)
		for ok && len(fields) > 0 && over > 0 {
			last := fields[len(fields)-1]
			fields = fields[:len(fields)-1]
			if field, isMap := last.(map[string]any); isMap {
				over -= discordTextLength(field["name"]) + discordTextLength(field["value"])
			}
		}
		if ok {
			embed["fields"] = fields
		}
	}
	for len(embeds) > 1 && discordEmbedTextLength(embeds) > discordMessageEmbedTextLimit {
		embeds = embeds[:len(embeds)-1]
	}
	return embeds, true
}

func discordEmbedTextLength(embeds []any) int {
	total := 0
	for _, raw := range embeds {
		embed, ok := raw.(map[string]any)
		if !ok {
			continue
		}
		total += discordTextLength(embed["title"]) + discordTextLength(embed["description"])
		if footer, ok := embed["footer"].(map[string]any); ok {
			total += discordTextLength(footer["text"])
		}
		if author, ok := embed["author"].(map[string]any); ok {
			total += discordTextLength(author["name"])
		}
		if fields, ok := embed["fields"].([]any); ok {
			for _, rawField := range fields {
				if field, ok := rawField.(map[string]any); ok {
					total += discordTextLength(field["name"]) + discordTextLength(field["value"])
				}
			}
		}
	}
	return total
}

func discordTextLength(value any) int {
	text, _ := value.(string)
	return utf8.RuneCountInString(text)
}
