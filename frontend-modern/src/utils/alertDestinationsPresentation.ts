import { t } from '@/i18n';
import type { NotificationDeliveryLogEntry } from '@/api/notifications';
import {
  notificationConnectionIssue,
  type NotificationConnectionIssue,
} from '@/utils/notificationConnectionIssue';
import {
  notificationEmailRefusal,
  type NotificationEmailRefusal,
} from '@/utils/notificationEmailRefusal';
import type { NotificationMinimumSeverity } from '@/utils/notificationMinimumSeverity';
export const ALERT_DESTINATIONS_CONFIG_LOAD_ERROR = 'Unable to load notification settings.';
export const ALERT_DESTINATIONS_WEBHOOK_LOAD_ERROR = 'Unable to load webhook settings.';
export const ALERT_DESTINATIONS_RETRY_LABEL = 'Retry';
export const ALERT_DESTINATIONS_RETRYING_LABEL = 'Retrying…';
export const ALERT_DESTINATIONS_ENABLED_LABEL = 'Enabled';
export const ALERT_DESTINATIONS_DISABLED_LABEL = 'Disabled';
export const ALERT_DESTINATION_MINIMUM_SEVERITY_LABEL = 'Minimum alert severity';
const ALERT_DESTINATION_RECOVERY_HELP =
  'Recoveries use the same destinations as the original alert.';
export const ALERT_DESTINATION_RESOURCE_TAG_HELP =
  'Leave blank for all resources at the selected severity.';
export const ALERT_DESTINATION_ALL_SEVERITIES_LABEL = 'All alerts';
export const ALERT_DESTINATION_WARNING_AND_CRITICAL_LABEL = 'Warnings and critical alerts';
export const ALERT_DESTINATION_WARNING_ONLY_LABEL = 'Warning alerts only';
export const ALERT_DESTINATION_CRITICAL_ONLY_LABEL = 'Critical alerts only';
export const ALERT_DESTINATIONS_EMAIL_PANEL_TITLE = 'Email notifications';
export const ALERT_DESTINATIONS_APPRISE_PANEL_TITLE = 'Apprise notifications';
export const ALERT_DESTINATIONS_EMAIL_OFF_MESSAGE = 'Send alerts through your SMTP server.';
export const ALERT_DESTINATIONS_APPRISE_OFF_MESSAGE =
  'Send grouped alerts through the local CLI or an Apprise server.';
export const ALERT_DESTINATIONS_APPRISE_TEST_LABEL = 'Send test';
export const ALERT_DESTINATIONS_APPRISE_TESTING_LABEL = 'Testing…';
export const ALERT_DESTINATIONS_APPRISE_MODE_LABEL = 'Delivery mode';
export const ALERT_DESTINATIONS_APPRISE_MODE_CLI_LABEL = 'Local Apprise CLI';
export const ALERT_DESTINATIONS_APPRISE_MODE_HTTP_LABEL = 'Remote Apprise API';
export const ALERT_DESTINATIONS_APPRISE_TARGETS_LABEL = 'Delivery targets';
export const ALERT_DESTINATIONS_APPRISE_TARGETS_PLACEHOLDER = `tgram://bot-token/-1001234567890:42
discord://token
mailto://alerts@example.com`;
export const ALERT_DESTINATIONS_APPRISE_TARGETS_HELP_CLI =
  'Separate URLs with commas or new lines. For Telegram topics, add :topic to the chat ID.';
export const ALERT_DESTINATIONS_APPRISE_TARGETS_HELP_HTTP =
  'Leave blank to use the server’s targets.';
export const ALERT_DESTINATIONS_APPRISE_CLI_RUNTIME_HELP =
  'Pulse runs apprise from the server’s PATH. Custom paths aren’t supported.';
export const ALERT_DESTINATIONS_APPRISE_SERVER_URL_LABEL = 'Server URL';
export const ALERT_DESTINATIONS_APPRISE_SERVER_URL_PLACEHOLDER =
  'https://apprise-api.internal:8000';
export const ALERT_DESTINATIONS_APPRISE_SERVER_URL_HELP = 'Use the base address without /notify.';
export const ALERT_DESTINATIONS_APPRISE_CONFIG_KEY_LABEL = 'Config key (optional)';
export const ALERT_DESTINATIONS_APPRISE_CONFIG_KEY_PLACEHOLDER = 'default';
export const ALERT_DESTINATIONS_APPRISE_CONFIG_KEY_HELP = 'Sends to /notify/<key>.';
export const ALERT_DESTINATIONS_APPRISE_API_KEY_LABEL = 'API key';
export const ALERT_DESTINATIONS_APPRISE_API_KEY_PLACEHOLDER = 'Optional API key';
export const ALERT_DESTINATIONS_APPRISE_API_KEY_HEADER_LABEL = 'API key header';
export const ALERT_DESTINATIONS_APPRISE_API_KEY_HEADER_DEFAULT = 'X-API-KEY';
export const ALERT_DESTINATIONS_APPRISE_API_KEY_HEADER_HELP = `Defaults to ${ALERT_DESTINATIONS_APPRISE_API_KEY_HEADER_DEFAULT}.`;
export const ALERT_DESTINATIONS_APPRISE_TLS_LABEL = 'TLS verification';
export const ALERT_DESTINATIONS_APPRISE_TLS_CHECKBOX_LABEL = 'Allow self-signed certificates';
export const ALERT_DESTINATIONS_APPRISE_TLS_HELP =
  'This turns off certificate verification for this server.';
export const APPRISE_TIMEOUT_MIN_SECONDS = 5;
export const APPRISE_TIMEOUT_MAX_SECONDS = 120;
const APPRISE_TIMEOUT_DEFAULT_SECONDS = 15;
export const ALERT_DESTINATIONS_APPRISE_TIMEOUT_LABEL = 'Timeout (seconds)';
export const ALERT_DESTINATIONS_APPRISE_TIMEOUT_HELP = `${APPRISE_TIMEOUT_MIN_SECONDS}–${APPRISE_TIMEOUT_MAX_SECONDS} seconds (default ${APPRISE_TIMEOUT_DEFAULT_SECONDS}).`;
export const ALERT_DESTINATIONS_APPRISE_ENABLE_FOR_TEST_ERROR =
  'Enable Apprise notifications before sending a test.';
export const ALERT_DESTINATIONS_APPRISE_MISSING_TARGETS_ERROR =
  'Add at least one Apprise target to test CLI delivery.';
export const ALERT_DESTINATIONS_APPRISE_MISSING_SERVER_URL_ERROR =
  'Enter an Apprise API server URL to test API delivery.';
export const ALERT_DESTINATIONS_APPRISE_INVALID_SERVER_URL_ERROR =
  'Apprise server URL must start with http:// or https://.';
export const ALERT_DESTINATIONS_APPRISE_API_KEY_REENTRY_ERROR =
  'Apprise server changed. Enter the API key again.';
const ALERT_DESTINATIONS_APPRISE_ONLY_DASH_TARGETS_ERROR =
  'Targets starting with "-" are discarded by Pulse for CLI security. Add a valid Apprise URL, or saving will disable Apprise.';
const ALERT_DESTINATIONS_APPRISE_SOME_DASH_TARGETS_WARNING =
  'Targets starting with "-" are discarded by Pulse for CLI security and will not receive alerts.';
export const ALERT_DESTINATIONS_EMAIL_TEST_FAILURE = 'Unable to send the test email.';
export const ALERT_DESTINATIONS_PUSH_PANEL_TITLE = 'Mobile push notifications';
export const ALERT_DESTINATIONS_PUSH_PANEL_DESCRIPTION =
  'Deliver alerts to your phone through the Pulse Mobile app.';
export const ALERT_DESTINATIONS_PUSH_READY_MESSAGE =
  'Alerts are pushed to Pulse Mobile devices paired with this instance until Pulse Mobile is retired on 31 March 2027. Manage pairing in Pulse Mobile settings.';
export const ALERT_DESTINATIONS_PUSH_MINIMUM_SEVERITY_HELP =
  'Choose whether phones receive warning and critical pushes or critical pushes only. Push copy stays private. Open Pulse Mobile for current alert state.';
export const ALERT_DESTINATIONS_PUSH_SETUP_LINK_LABEL = 'Open Pulse Mobile settings';
export const ALERT_DESTINATIONS_APPRISE_TEST_FAILURE = 'Unable to send the test notification.';

export const getAlertDestinationsConfigLoadError = () => ALERT_DESTINATIONS_CONFIG_LOAD_ERROR;
export const getAlertDestinationsWebhookLoadError = () => ALERT_DESTINATIONS_WEBHOOK_LOAD_ERROR;
export const getAlertDestinationsRetryLabel = (isRetrying: boolean) =>
  isRetrying ? ALERT_DESTINATIONS_RETRYING_LABEL : ALERT_DESTINATIONS_RETRY_LABEL;
export const getAlertDestinationsStatusLabel = (enabled: boolean) =>
  enabled ? ALERT_DESTINATIONS_ENABLED_LABEL : ALERT_DESTINATIONS_DISABLED_LABEL;
export const getAlertDestinationSeverityHelp = (minimumSeverity: NotificationMinimumSeverity) =>
  minimumSeverity === 'warning-only'
    ? `This excludes critical alerts. ${ALERT_DESTINATION_RECOVERY_HELP}`
    : ALERT_DESTINATION_RECOVERY_HELP;

const ALERT_DESTINATION_SEVERITY_LABELS: Record<NotificationMinimumSeverity, string> = {
  all: ALERT_DESTINATION_ALL_SEVERITIES_LABEL,
  warning: ALERT_DESTINATION_WARNING_AND_CRITICAL_LABEL,
  'warning-only': ALERT_DESTINATION_WARNING_ONLY_LABEL,
  critical: ALERT_DESTINATION_CRITICAL_ONLY_LABEL,
};
export const getAlertDestinationSeverityLabel = (minimumSeverity: NotificationMinimumSeverity) =>
  ALERT_DESTINATION_SEVERITY_LABELS[minimumSeverity] ?? ALERT_DESTINATION_ALL_SEVERITIES_LABEL;

export const getAlertDestinationsAppriseTestLabel = (isTesting: boolean) =>
  isTesting ? ALERT_DESTINATIONS_APPRISE_TESTING_LABEL : ALERT_DESTINATIONS_APPRISE_TEST_LABEL;
export const getAlertDestinationsAppriseTargetsHelp = (mode: 'cli' | 'http') =>
  mode === 'http'
    ? ALERT_DESTINATIONS_APPRISE_TARGETS_HELP_HTTP
    : ALERT_DESTINATIONS_APPRISE_TARGETS_HELP_CLI;
export const getAlertDestinationsAppriseTestError = (type: 'disabled' | 'missingTargets') =>
  type === 'disabled'
    ? ALERT_DESTINATIONS_APPRISE_ENABLE_FOR_TEST_ERROR
    : ALERT_DESTINATIONS_APPRISE_MISSING_TARGETS_ERROR;

export interface AlertAppriseServerUrlIssue {
  message: string;
  actionLabel?: string;
  suggestedUrl?: string;
}
export interface AlertAppriseServerUrlNotice extends AlertAppriseServerUrlIssue {
  suggestedConfigKey?: string;
}
export interface AlertAppriseFieldIssue {
  message: string;
  actionLabel?: string;
  suggestedValue?: string;
}

const APPRISE_SCHEME_RE = /^[a-zA-Z][a-zA-Z\d+.-]*:/;
const APPRISE_HOST_PORT_PREFIX_RE = /^(?:[a-zA-Z\d.-]+|\[[0-9a-fA-F:]+\]):\d+(?:[/?#]|$)/;
const APPRISE_HTTP_SCHEME_RE = /^https?:\/\//i;
const APPRISE_DUPLICATE_HTTP_SCHEME_RE = /^https?:\/\/(https?:\/\/.+)$/i;
const APPRISE_WRAPPED_VALUE_RE = /^(?:(["'`])(.+)\1|<([^<>]+)>)$/;
const APPRISE_EMBEDDED_HTTP_URL_RE = /https?:\/\/[^\s"'`<>]+/gi;
const APPRISE_PLACEHOLDER_TOKEN_RE = /<[a-z0-9_.-]+>|\{[a-z0-9_.-]+\}/i;
const APPRISE_URL_PLACEHOLDER_HOST_RE =
  /^(?:your[-_](?:apprise|server|host)(?:[-_][a-z0-9_-]+)?|replace[-_]?me)(?:\.|$)/i;
const APPRISE_CONFIG_KEY_PLACEHOLDER_RE = /^(?:your[-_](?:config[-_]?)?key|replace[-_]?me)$/i;
const APPRISE_NUMERIC_IPV4_RE = /^(?:\d{1,3}\.){3}\d{1,3}$/;
const APPRISE_UNSPECIFIED_HOST_RE = /^(?:0\.0\.0\.0|::|::ffff:(?:0\.0\.0\.0|0:0))$/i;
const APPRISE_LINK_LOCAL_HOST_RE =
  /^(?:169\.254(?:\.\d{1,3}){2}|224\.0\.0\.\d{1,3}|fe[89ab][0-9a-f]:|ff[0-9a-f]2:|::ffff:(?:169\.254(?:\.\d{1,3}){2}|a9fe:[0-9a-f]{1,4}|224\.0\.0\.\d{1,3}|e000:[0-9a-f]{1,2}))/i;
const APPRISE_CLOUD_METADATA_HOST_RE =
  /^(?:metadata\.google\.internal|metadata\.goog|100\.100\.100\.200|192\.0\.0\.192|168\.63\.129\.16|fd00:ec2:(?::|0:0:)[0-9a-f:]*|fd20:ce::254|::ffff:(?:100\.100\.100\.200|6464:64c8|192\.0\.0\.192|c000:c0|168\.63\.129\.16|a83f:8110))$/i;
const APPRISE_API_KEY_HEADER_NAME_RE = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;
const APPRISE_RESERVED_API_KEY_HEADERS = new Set([
  'accept',
  'content-length',
  'content-type',
  'host',
  'transfer-encoding',
]);
const APPRISE_CONFIG_KEY_PATH_RE = /^\/?(notify|cfg|add|get)\/([^/?#\s]+)\/*$/i;
const APPRISE_PLAIN_EMAIL_RE = /^[^@\s]+@[^@.\s]+\.[^@\s]+$/;
const APPRISE_TARGET_SCHEME_RE = /^(?:[a-zA-Z0-9._+-]+=)?[a-zA-Z][a-zA-Z\d+.-]*:\/\//;

const hasAppriseControlChar = (value: string): boolean =>
  [...value].some((ch) => ch.charCodeAt(0) <= 0x1f || ch.charCodeAt(0) === 0x7f);

const hasAppriseControlOrWhitespace = (value: string) =>
  hasAppriseControlChar(value) || /\s/.test(value);

const hasAppriseAuthorityUserinfo = (urlString: string): boolean => {
  const schemeIdx = urlString.indexOf('://');
  if (schemeIdx === -1) return false;
  const rest = urlString.slice(schemeIdx + 3);
  const endIdx = rest.search(/[/?#]/);
  return (endIdx === -1 ? rest : rest.slice(0, endIdx)).includes('@');
};

const isNumericAppriseIPHost = (hostname: string): boolean => {
  const host = hostname.replace(/^\[|\]$/g, '');
  return APPRISE_NUMERIC_IPV4_RE.test(host) || host.includes(':');
};

const decodeApprisePart = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

function parseAppriseOrigin(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed || hasAppriseAuthorityUserinfo(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    const scheme = parsed.protocol.toLowerCase();
    if (
      (scheme !== 'http:' && scheme !== 'https:') ||
      !parsed.hostname ||
      parsed.username ||
      parsed.password
    )
      return null;
    return `${scheme}//${parsed.hostname.toLowerCase()}:${parsed.port || (scheme === 'https:' ? '443' : '80')}`;
  } catch {
    return null;
  }
}

const isAppriseSlash = (ch: string): boolean => ch === '/';

const trimTrailing = (value: string, match: (ch: string) => boolean): string => {
  let end = value.length;
  while (end > 0 && match(value[end - 1])) end -= 1;
  return value.slice(0, end);
};

function stripTrailingApprisePath(rawUrl: string, segment: string, hasKey: boolean): string {
  let end = rawUrl.length;
  while (end > 0) {
    if (rawUrl[end - 1] === '/') end -= 1;
    else if (end >= 3 && rawUrl.slice(end - 3, end).toLowerCase() === '%2f') end -= 3;
    else break;
  }
  let base = rawUrl.slice(0, end);
  if (hasKey) {
    const sepIdx = Math.max(base.lastIndexOf('/'), base.toLowerCase().lastIndexOf('%2f'));
    if (sepIdx < 0) return rawUrl;
    base = base.slice(0, sepIdx);
  }
  const lower = base.toLowerCase();
  if (lower.endsWith(`/${segment}`)) return base.slice(0, -(segment.length + 1));
  if (lower.endsWith(`%2f${segment}`)) return base.slice(0, -(segment.length + 3));
  return rawUrl;
}

function appriseServerUrlKeepsOrigin(savedUrl: string, requestedUrl: string): boolean {
  const saved = trimTrailing(savedUrl.trim(), isAppriseSlash);
  const requested = trimTrailing(requestedUrl.trim(), isAppriseSlash);
  if (!saved) return false;
  return (
    saved === requested ||
    (parseAppriseOrigin(saved) ?? '') === (parseAppriseOrigin(requested) ?? '_')
  );
}

function resolveSuggestedAppriseUrl(candidate: string): string | undefined {
  let current = candidate.trim();
  for (let step = 0; step < 3; step += 1) {
    const issue = validateAppriseServerUrl(current, false);
    if (!issue) return current;
    if (!issue.suggestedUrl || issue.suggestedUrl === current) return undefined;
    current = issue.suggestedUrl;
  }
  return validateAppriseServerUrl(current, false) ? undefined : current;
}

function validateAppriseServerUrl(
  rawUrl: string,
  allowNested: boolean,
  required = false,
): AlertAppriseServerUrlIssue | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return required ? { message: 'Enter an Apprise server URL to send HTTP notifications.' } : null;
  }

  if (hasAppriseControlOrWhitespace(trimmed)) {
    if (allowNested && !APPRISE_HTTP_SCHEME_RE.test(trimmed)) {
      const matches = trimmed.match(APPRISE_EMBEDDED_HTTP_URL_RE);
      const suggestedUrl =
        matches?.length === 1
          ? resolveSuggestedAppriseUrl(trimTrailing(matches[0], (ch) => /[),.;:]/.test(ch)))
          : undefined;
      if (suggestedUrl) {
        return {
          message: 'Paste only the Apprise server URL, not the full command.',
          actionLabel: 'Use URL',
          suggestedUrl,
        };
      }
    }
    return { message: 'Apprise server URL cannot contain spaces or control characters.' };
  }

  const wrapped = APPRISE_WRAPPED_VALUE_RE.exec(trimmed);
  const unwrapped = wrapped?.[2] ?? wrapped?.[3];
  const dupScheme = APPRISE_DUPLICATE_HTTP_SCHEME_RE.exec(trimmed)?.[1];
  const repaired = unwrapped && APPRISE_HTTP_SCHEME_RE.test(unwrapped) ? unwrapped : dupScheme;
  if (repaired) {
    const suggestedUrl = allowNested ? resolveSuggestedAppriseUrl(repaired) : undefined;
    return {
      message: dupScheme
        ? 'Apprise server URL starts with a duplicate scheme.'
        : 'Remove surrounding quotes or brackets from the Apprise server URL.',
      ...(suggestedUrl ? { actionLabel: 'Use URL', suggestedUrl } : {}),
    };
  }

  if (!APPRISE_HTTP_SCHEME_RE.test(trimmed)) {
    const looksLikeHost =
      (!APPRISE_SCHEME_RE.test(trimmed) || APPRISE_HOST_PORT_PREFIX_RE.test(trimmed)) &&
      !trimmed.startsWith('//');
    if (looksLikeHost && allowNested) {
      const candidateUrl = `https://${trimmed}`;
      if (!validateAppriseServerUrl(candidateUrl, false)) {
        const candidate = new URL(candidateUrl);
        const host = candidate.hostname;
        if (host.includes('.') || host === 'localhost' || host.startsWith('[') || candidate.port) {
          return {
            message: ALERT_DESTINATIONS_APPRISE_INVALID_SERVER_URL_ERROR,
            actionLabel: 'Add https://',
            suggestedUrl: candidateUrl,
          };
        }
      }
    }
    return { message: ALERT_DESTINATIONS_APPRISE_INVALID_SERVER_URL_ERROR };
  }

  if (APPRISE_PLACEHOLDER_TOKEN_RE.test(trimmed)) {
    return {
      message: 'Replace the placeholder in the Apprise server URL with your actual server address.',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { message: 'Enter a valid http:// or https:// Apprise server URL.' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { message: ALERT_DESTINATIONS_APPRISE_INVALID_SERVER_URL_ERROR };
  }
  const host = parsed.hostname.toLowerCase();
  if (!host) return { message: 'Apprise server URL must include a hostname.' };
  if (parsed.port === '0') {
    return { message: 'Apprise server URL port must be between 1 and 65535.' };
  }
  if (parsed.username || parsed.password || hasAppriseAuthorityUserinfo(trimmed)) {
    return {
      message:
        'Remove credentials (user:pass@) from the Apprise server URL. Use the API key field instead.',
    };
  }

  const hasQuery = parsed.search.length > 1;
  const hasFragment = parsed.hash.length > 1;
  if (hasQuery || hasFragment) {
    const cutIndices = [trimmed.indexOf('?'), trimmed.indexOf('#')].filter((idx) => idx >= 0);
    const suggestedUrl = cutIndices.length > 0 ? trimmed.slice(0, Math.min(...cutIndices)) : '';
    const issue =
      hasQuery && hasFragment
        ? { detail: 'a query string or #fragment', actionLabel: 'Remove query & fragment' }
        : hasQuery
          ? { detail: 'a query string', actionLabel: 'Remove query' }
          : { detail: 'a #fragment', actionLabel: 'Remove fragment' };
    return {
      message: `Apprise server URL cannot include ${issue.detail}.`,
      ...(suggestedUrl ? { actionLabel: issue.actionLabel, suggestedUrl } : {}),
    };
  }

  const bareHost = trimTrailing(host.replace(/^\[|\]$/g, ''), (ch) => ch === '.');
  if (APPRISE_UNSPECIFIED_HOST_RE.test(bareHost)) {
    return {
      message:
        'Apprise server URLs pointing to unspecified addresses (0.0.0.0 or ::) are not allowed.',
    };
  }
  if (APPRISE_LINK_LOCAL_HOST_RE.test(bareHost)) {
    return {
      message:
        'Apprise server URLs pointing to link-local addresses (169.254.x.x or fe80::) are not allowed.',
    };
  }
  if (APPRISE_CLOUD_METADATA_HOST_RE.test(bareHost)) {
    return { message: 'Apprise server URLs pointing to cloud metadata endpoints are not allowed.' };
  }
  if (
    APPRISE_URL_PLACEHOLDER_HOST_RE.test(bareHost) ||
    APPRISE_PLACEHOLDER_TOKEN_RE.test(decodeApprisePart(parsed.pathname))
  ) {
    return {
      message: 'Replace the placeholder in the Apprise server URL with your actual server address.',
    };
  }
  return null;
}

export const getAlertDestinationsAppriseServerUrlIssue = (
  rawUrl: string,
  options: { required?: boolean } = {},
): AlertAppriseServerUrlIssue | null => validateAppriseServerUrl(rawUrl, true, options.required);

export function getAlertDestinationsAppriseServerUrlNotice(
  rawUrl: string,
  skipTlsVerify = false,
): AlertAppriseServerUrlNotice | null {
  const trimmed = rawUrl.trim();
  if (!trimmed || getAlertDestinationsAppriseServerUrlIssue(trimmed)) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  const normalizedPath = trimTrailing(decodeApprisePart(parsed.pathname), isAppriseSlash);
  const endpointOnlyMatch = /\/(notify|cfg|add|get|details|status)$/i.exec(normalizedPath);
  if (endpointOnlyMatch) {
    const segment = endpointOnlyMatch[1].toLowerCase();
    const stripped = stripTrailingApprisePath(trimmed, segment, false);
    return {
      message: `Use the base Apprise server URL without /${segment}. Pulse appends /notify (or /notify/<config key>) automatically.`,
      ...(stripped && stripped !== trimmed
        ? { actionLabel: 'Use base URL', suggestedUrl: stripped }
        : {}),
    };
  }
  const keyedPathMatch = /\/(notify|cfg|add|get)\/([^/]+)$/i.exec(normalizedPath);
  if (keyedPathMatch) {
    const [, rawSegment, key] = keyedPathMatch;
    const segment = rawSegment.toLowerCase();
    const isNotify = segment === 'notify';
    const stripped = stripTrailingApprisePath(trimmed, segment, true);
    return {
      message: isNotify
        ? 'Pulse appends /notify/<config key> automatically. Use only the base Apprise server URL here and set Config key below.'
        : 'Use the base Apprise server URL, not the web UI config path. Set Config key below so Pulse posts to /notify/<config key>.',
      ...(stripped && stripped !== trimmed && key
        ? { actionLabel: 'Move key to Config key', suggestedUrl: stripped, suggestedConfigKey: key }
        : {}),
    };
  }

  if (parsed.protocol === 'https:' && isNumericAppriseIPHost(parsed.hostname) && !skipTlsVerify) {
    return {
      message:
        'Using https:// with an IP address will fail TLS verification unless the server certificate includes that IP or self-signed certificates are allowed below.',
    };
  }

  return null;
}

const isValidAppriseConfigKeyValue = (key: string): boolean =>
  Boolean(key) &&
  !hasAppriseControlOrWhitespace(key) &&
  !/[/?#]/.test(key) &&
  !APPRISE_PLACEHOLDER_TOKEN_RE.test(key) &&
  !APPRISE_CONFIG_KEY_PLACEHOLDER_RE.test(key);

const suggestAppriseConfigKey = (message: string, key: string): AlertAppriseFieldIssue =>
  isValidAppriseConfigKeyValue(key)
    ? { message, actionLabel: `Use "${key}"`, suggestedValue: key }
    : { message };

export function getAlertDestinationsAppriseConfigKeyIssue(
  rawKey: string,
): AlertAppriseFieldIssue | null {
  const trimmed = rawKey.trim();
  if (!trimmed) return null;
  if (hasAppriseControlOrWhitespace(trimmed)) {
    return { message: 'Apprise config key cannot contain spaces or control characters.' };
  }
  if (
    APPRISE_PLACEHOLDER_TOKEN_RE.test(trimmed) ||
    APPRISE_CONFIG_KEY_PLACEHOLDER_RE.test(trimmed)
  ) {
    return { message: 'Replace the placeholder with your actual Apprise config key.' };
  }
  const wrapped = APPRISE_WRAPPED_VALUE_RE.exec(trimmed);
  const unwrapped = wrapped?.[2]?.trim();
  if (unwrapped && isValidAppriseConfigKeyValue(unwrapped)) {
    return suggestAppriseConfigKey(
      'Remove surrounding quotes from the Apprise config key.',
      unwrapped,
    );
  }
  if (APPRISE_HTTP_SCHEME_RE.test(trimmed)) {
    try {
      const match = /\/(?:notify|cfg|add|get)\/([^/?#]+)$/i.exec(
        trimTrailing(decodeApprisePart(new URL(trimmed).pathname), isAppriseSlash),
      );
      if (match?.[1]) {
        return suggestAppriseConfigKey(
          'Enter only the config key, not the full Apprise URL.',
          match[1],
        );
      }
    } catch {
      // Fall through to path-character check.
    }
  }
  const pathMatch = APPRISE_CONFIG_KEY_PATH_RE.exec(trimmed);
  if (pathMatch) {
    return suggestAppriseConfigKey(
      `Enter only the config key without /${pathMatch[1].toLowerCase()}/.`,
      pathMatch[2],
    );
  }
  const edgeTrimmed = trimTrailing(trimmed.replace(/^\/+/, ''), isAppriseSlash);
  if (trimmed !== edgeTrimmed && isValidAppriseConfigKeyValue(edgeTrimmed)) {
    return suggestAppriseConfigKey(
      'Enter only the config key without leading or trailing slashes.',
      edgeTrimmed,
    );
  }
  if (/[/?#]/.test(trimmed)) {
    return { message: 'Apprise config key cannot contain /, ?, or # characters.' };
  }
  return null;
}

export function getAlertDestinationsAppriseApiKeyHeaderIssue(rawHeader: string): string | null {
  const trimmed = rawHeader.trim();
  if (!trimmed) return null;
  if (trimmed.includes(':')) {
    return 'Enter only the header name, without a colon or value.';
  }
  if (!APPRISE_API_KEY_HEADER_NAME_RE.test(trimmed)) {
    return 'API key header name must use standard HTTP header characters without spaces.';
  }
  if (APPRISE_RESERVED_API_KEY_HEADERS.has(trimmed.toLowerCase())) {
    return 'Use an authentication header name (for example, X-API-KEY), not a reserved HTTP header.';
  }
  return null;
}

interface AppriseApiKeyState {
  enabled?: boolean;
  mode: 'cli' | 'http';
  serverUrl: string;
  apiKey: string;
  hasApiKey: boolean;
  skipTlsVerify: boolean;
  savedServerUrl?: string;
  savedSkipTlsVerify?: boolean;
}

export function getAlertDestinationsAppriseApiKeyIssue(config: AppriseApiKeyState): string | null {
  if (config.mode !== 'http') return null;
  if (hasAppriseControlChar(config.apiKey)) {
    return 'Apprise API key cannot contain control characters or line breaks.';
  }
  if (APPRISE_PLACEHOLDER_TOKEN_RE.test(config.apiKey.trim())) {
    return 'Replace the placeholder with your actual Apprise API key.';
  }
  return config.enabled === false ? null : savedAppriseApiKeyIssue(config);
}

export function getAlertDestinationsAppriseApiKeyHint(config: AppriseApiKeyState): string | null {
  if (config.mode !== 'http' || !config.hasApiKey || config.apiKey) return null;
  if (!isValidAppriseServerUrl(config.serverUrl) || savedAppriseApiKeyIssue(config)) return null;
  return 'Leave blank to keep the saved API key.';
}

function savedAppriseApiKeyIssue(config: AppriseApiKeyState): string | null {
  if (!config.hasApiKey || config.apiKey.trim() !== '' || config.savedServerUrl === undefined) {
    return null;
  }
  const trimmedServerUrl = config.serverUrl.trim();
  if (!isValidAppriseServerUrl(trimmedServerUrl)) return null;
  if (!appriseServerUrlKeepsOrigin(config.savedServerUrl, trimmedServerUrl)) {
    return ALERT_DESTINATIONS_APPRISE_API_KEY_REENTRY_ERROR;
  }
  return config.skipTlsVerify && config.savedSkipTlsVerify === false
    ? 'Turn off “Allow self-signed certificates” to keep the saved API key.'
    : null;
}

export const isValidAppriseServerUrl = (serverUrl: string) =>
  Boolean(serverUrl.trim()) && getAlertDestinationsAppriseServerUrlIssue(serverUrl) === null;

export const clampAppriseTimeoutSeconds = (value: number) =>
  Number.isFinite(value)
    ? Math.min(
        APPRISE_TIMEOUT_MAX_SECONDS,
        Math.max(APPRISE_TIMEOUT_MIN_SECONDS, Math.trunc(value)),
      )
    : APPRISE_TIMEOUT_DEFAULT_SECONDS;

function getAlertDestinationsAppriseTargetIssue(targets: readonly string[]): string | null {
  for (const target of targets) {
    const beforeQuery = target.split('?', 1)[0] ?? target;
    if (hasAppriseControlChar(target) || /\s/.test(beforeQuery)) {
      return 'Put one Apprise target URL per line or separate them with commas. Targets cannot contain spaces.';
    }
    const wrapped = APPRISE_WRAPPED_VALUE_RE.exec(target);
    const unwrapped = wrapped?.[2] ?? wrapped?.[3];
    if (unwrapped && APPRISE_TARGET_SCHEME_RE.test(unwrapped)) {
      return 'Remove surrounding quotes or brackets from Apprise delivery targets.';
    }
    if (APPRISE_PLACEHOLDER_TOKEN_RE.test(target)) {
      return 'Replace placeholders in Apprise delivery targets with your actual credentials or URLs.';
    }
    if (!APPRISE_TARGET_SCHEME_RE.test(target)) {
      return APPRISE_PLAIN_EMAIL_RE.test(target) || /^mailto:/i.test(target)
        ? 'Prefix email targets with mailto:// (for example, mailto://user:pass@smtp.example.com).'
        : 'Each Apprise target must include a service scheme (for example, tgram://, discord://, or mailto://).';
    }
  }
  return null;
}

export function getAlertDestinationsAppriseTargetsNotice(config: {
  enabled: boolean;
  mode: 'cli' | 'http';
  targets: readonly string[];
}) {
  if (!config.enabled) return null;
  const nonDash = config.targets.filter((target) => !target.startsWith('-'));
  const dashCount = config.targets.length - nonDash.length;
  if (config.mode === 'cli' && nonDash.length === 0) {
    return dashCount > 0
      ? ALERT_DESTINATIONS_APPRISE_ONLY_DASH_TARGETS_ERROR
      : 'Add at least one delivery target URL to send Apprise notifications.';
  }
  return (
    getAlertDestinationsAppriseTargetIssue(nonDash) ??
    (dashCount > 0 ? ALERT_DESTINATIONS_APPRISE_SOME_DASH_TARGETS_WARNING : null)
  );
}

export function getAlertDestinationsAppriseBlockingIssue(
  config: AppriseApiKeyState & {
    enabled: boolean;
    targets: readonly string[];
    configKey?: string;
    apiKeyHeader?: string;
  },
  options: { forTest?: boolean } = {},
): string | null {
  if (!config.enabled) {
    return options.forTest ? ALERT_DESTINATIONS_APPRISE_ENABLE_FOR_TEST_ERROR : null;
  }
  const nonDashTargets = config.targets.filter((target) => !target.startsWith('-'));
  if (config.mode === 'cli') {
    if (nonDashTargets.length === 0) {
      return options.forTest
        ? ALERT_DESTINATIONS_APPRISE_MISSING_TARGETS_ERROR
        : getAlertDestinationsAppriseTargetsNotice(config);
    }
    return getAlertDestinationsAppriseTargetIssue(nonDashTargets);
  }
  if (options.forTest && !config.serverUrl.trim()) {
    return ALERT_DESTINATIONS_APPRISE_MISSING_SERVER_URL_ERROR;
  }
  return (
    getAlertDestinationsAppriseServerUrlIssue(config.serverUrl, { required: true })?.message ??
    getAlertDestinationsAppriseConfigKeyIssue(config.configKey ?? '')?.message ??
    getAlertDestinationsAppriseApiKeyIssue(config) ??
    getAlertDestinationsAppriseApiKeyHeaderIssue(config.apiKeyHeader ?? '') ??
    getAlertDestinationsAppriseTargetIssue(nonDashTargets) ??
    null
  );
}

export const getAlertDestinationsAppriseValidationError = (
  type: 'disabled' | 'missingTargets' | 'missingServerUrl' | 'invalidServerUrl',
) =>
  type === 'missingServerUrl'
    ? ALERT_DESTINATIONS_APPRISE_MISSING_SERVER_URL_ERROR
    : type === 'invalidServerUrl'
      ? ALERT_DESTINATIONS_APPRISE_INVALID_SERVER_URL_ERROR
      : getAlertDestinationsAppriseTestError(type);

export const getAlertDestinationsEmailTestFailure = () => ALERT_DESTINATIONS_EMAIL_TEST_FAILURE;
export const getAlertDestinationsAppriseTestFailure = () => ALERT_DESTINATIONS_APPRISE_TEST_FAILURE;

type DeliveryHealthStatus = {
  status: 'degraded' | 'unavailable';
  storageUnsettled?: boolean;
  configurationUnavailable?: boolean;
  storageBootstrapUnavailable?: boolean;
  occurrenceUnavailable?: boolean;
};

const storageWarning = 'Pulse cannot save delivery records';
const storageIsOnlyCause = (input: DeliveryHealthStatus) =>
  input.storageUnsettled &&
  !input.configurationUnavailable &&
  !input.storageBootstrapUnavailable &&
  !input.occurrenceUnavailable;

export function getAlertDestinationsDeliveryHealthTitle(input: DeliveryHealthStatus) {
  if (input.status === 'degraded') return 'Notification delivery needs attention';
  if (input.occurrenceUnavailable && input.storageUnsettled) return 'Delivery paused';
  return storageIsOnlyCause(input) ? storageWarning : 'Notification delivery status is unavailable';
}

type AlertDestinationsDeliveryHealthInput = DeliveryHealthStatus & {
  failed: number;
  deadLetter: number;
  retrying?: number;
  completedRetentionDays: number;
  deadLetterRetentionDays: number;
  canReviewDeliveryActivity?: boolean;
  canManageQueue?: boolean;
};

type AlertDestinationsRetainedOutcomesInput = Pick<
  AlertDestinationsDeliveryHealthInput,
  | 'failed'
  | 'deadLetter'
  | 'retrying'
  | 'completedRetentionDays'
  | 'deadLetterRetentionDays'
  | 'canManageQueue'
>;

function getRetainedDeliveryOutcomes(input: AlertDestinationsRetainedOutcomesInput) {
  const outcomes: string[] = [];
  for (const [count, days] of [
    [input.failed, input.completedRetentionDays],
    [input.deadLetter, input.deadLetterRetentionDays],
  ] as const) {
    if (count > 0) {
      outcomes.push(
        `${count} failed ${count === 1 ? 'delivery' : 'deliveries'} retained for ${days} days`,
      );
    }
  }
  return outcomes.join(' and ') || 'A failed delivery';
}

const ACTIONABLE_FAILURE_CLASSES = [
  'authentication',
  'rate_limited',
  'connectivity',
  'tls',
  'configuration',
  'rejected',
  'server_error',
] as const;
const DELIVERY_FAILURE_CLASS_ORDER: readonly string[] = [...ACTIONABLE_FAILURE_CLASSES, 'unknown'];
// Mirrors NotificationFailureClass.Retryable in internal/notifications/failure_class.go:
// these causes stop retrying as soon as they are recognised.
const DELIVERY_FAILURE_CLASSES_NOT_RETRIED: ReadonlySet<string> = new Set([
  'authentication',
  'configuration',
  'rejected',
  'tls',
]);

export const isDeliveryFailureClassNotRetried = (failureClass?: string): boolean =>
  Boolean(failureClass && DELIVERY_FAILURE_CLASSES_NOT_RETRIED.has(failureClass));

// A permanent error can end a retry after an earlier attempt lost its reply.
export const isUnretriedDeliveryFailure = (
  entry: Pick<NotificationDeliveryLogEntry, 'attempts' | 'failureClass'>,
): boolean => entry.attempts === 1 && isDeliveryFailureClassNotRetried(entry.failureClass);

export function compareDeliveryFailureClasses(
  leftKey: string,
  leftCount: number,
  rightKey: string,
  rightCount: number,
): number {
  if (rightCount !== leftCount) return rightCount - leftCount;
  const rank = (key: string) => {
    const idx = DELIVERY_FAILURE_CLASS_ORDER.indexOf(key);
    return idx === -1 ? DELIVERY_FAILURE_CLASS_ORDER.length : idx;
  };
  return rank(leftKey) - rank(rightKey);
}

export const ALERT_DESTINATIONS_DELIVERY_NOT_RETRIED_NOTE =
  'Fix causes marked Not retried before trying again.';

// The same explanations appear in test results and in the optional delivery details.
const DELIVERY_FAILURE_CLASS_GUIDANCE: Record<string, string> = {
  authentication: 'Check destination credentials, tokens, and account permissions.',
  rate_limited:
    'The provider asked Pulse to slow down. Repeated tests and retries make this worse, so wait before retrying.',
  connectivity:
    'DNS, a firewall, a refused connection, or a timeout between Pulse and the destination. Test reachability from the Pulse server or container, not from your browser.',
  tls: 'Check certificate trust, expiry, and hostname, and that an https:// URL is not pointing at a plain HTTP server.',
  configuration:
    'Review the enabled destination configuration and required fields. Save the final https:// URL directly if a reverse proxy redirects http:// to https://. For a trusted private receiver, add its range under Allowed Private IP Ranges for Webhooks in Settings → System → Network.',
  rejected:
    'The destination answered but refused the message, such as an HTTP 400 or 404, or a mail server refusing a recipient. Check the URL path, recipient, and any custom payload template.',
  server_error:
    'Check the destination service status and server logs. Wait for service to resume before retrying.',
  unknown:
    'Open Technical details in Recent delivery activity. A message can arrive without confirmation. For email, check the inbox before retrying.',
};

function retainedFailuresForViewer(input: AlertDestinationsRetainedOutcomesInput) {
  return `${getRetainedDeliveryOutcomes(input)}. Ask an administrator to review the failed deliveries.`;
}

export function getAlertDestinationsDeliveryRecoveryNote(
  input: AlertDestinationsRetainedOutcomesInput,
) {
  if (input.canManageQueue === false) return retainedFailuresForViewer(input);
  const dismissal =
    (input.retrying ?? 0) > 0
      ? 'Dismissing failures leaves other retries running.'
      : 'Dismiss failures to clear the warning and keep the history.';
  return `${getRetainedDeliveryOutcomes(input)}. Test your fix first. Retrying uses the original settings. ${dismissal}`;
}

interface AlertDeliveryFailureBreakdownItem {
  failureClass: string;
  label: string;
  count: number;
  guidance: string;
  // True when Pulse stopped retrying this cause on its own.
  notRetried: boolean;
}

export interface AlertDeliveryQueueMetric {
  key: 'failed' | 'deadLetter' | 'pending' | 'sending' | 'sent';
  label: string;
  count: number;
  tone: 'danger' | 'warning' | 'info' | 'success';
}

export function getAlertDestinationsDeliveryFailureBreakdown(
  failureClasses7d?: Record<string, number>,
  failureClassesAvailable?: boolean,
): AlertDeliveryFailureBreakdownItem[] {
  if (!failureClassesAvailable || !failureClasses7d) return [];
  return Object.entries(failureClasses7d)
    .filter(([, count]) => Number.isFinite(count) && count > 0)
    .sort(([leftKey, leftCount], [rightKey, rightCount]) =>
      compareDeliveryFailureClasses(leftKey, leftCount, rightKey, rightCount),
    )
    .map(([failureClass, count]) => ({
      failureClass,
      label: getAlertDeliveryLogFailureClassLabel(failureClass),
      count,
      guidance:
        DELIVERY_FAILURE_CLASS_GUIDANCE[failureClass] ?? DELIVERY_FAILURE_CLASS_GUIDANCE.unknown,
      notRetried: isDeliveryFailureClassNotRetried(failureClass),
    }));
}

const DELIVERY_QUEUE_METRIC_SPECS = [
  { key: 'failed', label: 'Failed', tone: 'danger', terminal: true },
  { key: 'deadLetter', label: 'Retries stopped', tone: 'danger', terminal: true },
  { key: 'pending', label: 'Queued', tone: 'warning', terminal: false },
  { key: 'sending', label: 'Sending', tone: 'info', terminal: false },
  { key: 'sent', label: 'Sent', tone: 'success', terminal: false },
] as const;

export function getAlertDestinationsDeliveryQueueMetrics(
  health: Record<AlertDeliveryQueueMetric['key'], number>,
  options?: { terminalOnly?: boolean },
): AlertDeliveryQueueMetric[] {
  return DELIVERY_QUEUE_METRIC_SPECS.filter(
    ({ key, terminal }) => health[key] > 0 && (!options?.terminalOnly || terminal),
  ).map(({ key, label, tone }) => ({ key, label, count: health[key], tone }));
}

function onlyAutomaticRetries(input: AlertDestinationsRetainedOutcomesInput) {
  return (input.retrying ?? 0) > 0 && input.failed + input.deadLetter === 0;
}

function getAlertDestinationsDeliveryLeadSummary(input: AlertDestinationsRetainedOutcomesInput) {
  const retrying = input.retrying ?? 0;
  const stopped = input.failed + input.deadLetter;
  if (onlyAutomaticRetries(input)) {
    return `${retrying} ${retrying === 1 ? 'delivery has' : 'deliveries have'} failed repeatedly. Pulse is still trying.`;
  }
  if (stopped === 0) return 'Check your notification settings.';
  const lead = `${stopped} ${stopped === 1 ? 'delivery' : 'deliveries'} failed. Retries stopped.`;
  if (retrying === 0) return lead;
  return `${lead} Retrying ${retrying} other ${retrying === 1 ? 'notification' : 'notifications'}.`;
}

function getUnavailableDeliveryDescription(
  input: AlertDestinationsDeliveryHealthInput,
  summary: boolean,
) {
  const causes: string[] = [];
  if (input.storageBootstrapUnavailable) {
    causes.push(
      'Pulse cannot prepare saved notification delivery records. Check server storage and logs, then restart Pulse.',
    );
  } else if (input.configurationUnavailable) {
    causes.push(
      'Pulse could not load saved notification settings. Restore a configuration backup and restart Pulse.',
    );
  }
  if (input.storageBootstrapUnavailable || input.configurationUnavailable) {
    causes.push('Existing queued notifications are paused. New notifications are not queued.');
  }
  if (input.occurrenceUnavailable && input.storageUnsettled) {
    causes.push(
      'Pulse cannot verify active alerts or save delivery records.',
      input.canManageQueue === false
        ? 'Ask an administrator to check server logs, disk space and write permissions.'
        : 'Check server logs, disk space and write permissions, then refresh.',
    );
  } else if (input.occurrenceUnavailable) {
    causes.push(
      'Delivery is paused until Pulse can verify active alerts. Check the alerts and server logs, then refresh.',
    );
  } else if (input.storageUnsettled) {
    if (!storageIsOnlyCause(input)) causes.push(storageWarning + '.');
    causes.push(
      input.canManageQueue === false
        ? 'Ask an administrator to check server disk space and write permissions.'
        : 'Check server disk space and write permissions, then refresh.',
    );
  }
  if (causes.length === 0) {
    causes.push(
      summary || input.canManageQueue === false
        ? input.canReviewDeliveryActivity === false
          ? 'Pulse could not verify the notification queue. Ask an administrator to check delivery activity.'
          : 'Pulse could not verify the notification queue. Refresh to try again.'
        : 'Pulse could not verify the notification queue. Check your settings and send a test before relying on delivery.',
    );
  }
  if (input.failed + input.deadLetter > 0) {
    causes.push(
      input.canManageQueue === false && !input.storageUnsettled
        ? retainedFailuresForViewer(input)
        : `${getRetainedDeliveryOutcomes(input)}.`,
    );
  }
  return causes.join(' ');
}

export function getAlertDestinationsDeliveryHealthSummary(
  input: AlertDestinationsDeliveryHealthInput,
) {
  if (input.status === 'unavailable') return getUnavailableDeliveryDescription(input, true);
  const lead = getAlertDestinationsDeliveryLeadSummary(input);
  return input.canReviewDeliveryActivity === false
    ? `${lead} Ask an administrator to check delivery activity.`
    : lead;
}

export function getAlertDestinationsDeliveryHealthDescription(
  input: AlertDestinationsDeliveryHealthInput,
) {
  if (input.status === 'unavailable') return getUnavailableDeliveryDescription(input, false);
  const lead = getAlertDestinationsDeliveryLeadSummary(input);
  return onlyAutomaticRetries(input) ? `${lead} Check the errors marked Retrying.` : lead;
}

const ALERT_DESTINATIONS_DELIVERY_RETRY_CONFIRM_LABEL = 'Confirm retry';
const ALERT_DESTINATIONS_DELIVERY_DISMISS_CONFIRM_LABEL = 'Confirm dismiss';
const ALERT_DESTINATIONS_DELIVERY_CONFIRM_CANCEL_LABEL = 'Cancel';
export const getAlertDestinationsDeliveryRefreshLabel = () => 'Refresh delivery status';
export const getAlertDestinationsDeliveryRetryLabel = () => 'Retry retained deliveries';
export const getAlertDestinationsDeliveryRetryConfirmLabel = () =>
  ALERT_DESTINATIONS_DELIVERY_RETRY_CONFIRM_LABEL;
export const getAlertDestinationsDeliveryDismissLabel = () => 'Dismiss retained failures';
export const getAlertDestinationsDeliveryDismissConfirmLabel = () =>
  ALERT_DESTINATIONS_DELIVERY_DISMISS_CONFIRM_LABEL;
export const getAlertDestinationsDeliveryConfirmCancelLabel = () =>
  ALERT_DESTINATIONS_DELIVERY_CONFIRM_CANCEL_LABEL;
export const getAlertDestinationsDeliveryReviewLabel = () => 'Review delivery activity';

export function getAlertDestinationsDeliveryRetryConfirmation(
  count: number,
  options?: { hasNotRetried?: boolean; hasRateLimited?: boolean },
) {
  const parts = [
    `Retry ${count === 1 ? '1 failed delivery' : `all ${count} failed deliveries`}? Pulse uses the original settings. A destination that accepted an earlier attempt may receive a duplicate.`,
  ];
  if (options?.hasNotRetried) {
    parts.push(
      'If you changed settings in Pulse, dismiss the old failures. Otherwise fix the cause at the destination first.',
    );
  }
  if (options?.hasRateLimited) parts.push('Wait for any rate limits to clear.');
  return parts.join(' ');
}

export const getAlertDestinationsDeliveryDismissConfirmation = (count: number, retrying = 0) =>
  `${count === 1 ? 'Dismiss 1 failed delivery? Pulse will not resend it.' : `Dismiss all ${count} failed deliveries? Pulse will not resend them.`}${retrying > 0 ? ' Other retries will continue.' : ''} Delivery history remains available.`;

export const getAlertDestinationsHeldEventsUnavailable = () =>
  'Pulse could not read held or deferred notifications. Refresh to try again.';
export const getAlertDestinationsDeliveryLogLoading = (includeHeld = false) =>
  includeHeld ? 'Loading delivery activity...' : 'Loading delivery attempts...';
export const getAlertDestinationsHeldEventsLoading = () =>
  'Loading held and deferred notifications...';
export const getAlertDestinationsDeliveryLogTitle = () => 'Recent delivery activity';
export const getAlertDestinationsDeliveryLogDescription = (
  completedRetentionDays: number,
  deadLetterRetentionDays: number,
) =>
  `Pulse keeps completed attempts for ${completedRetentionDays} days and stopped retries for ${deadLetterRetentionDays} days. A retry after a lost reply can send a second copy.`;
export const getAlertDestinationsDeliveryLogEmpty = () =>
  'No alert deliveries were attempted in this window.';
export const getAlertDestinationsDeliveryLogUnavailable = (includeHeld = false) =>
  includeHeld
    ? 'Could not load delivery activity. Refresh to try again.'
    : 'Pulse could not read the delivery log. Refresh to check delivery attempts.';

// A later success says nothing about whether the first attempt arrived.
const POSSIBLE_DUPLICATE = 'Possible duplicate';

type AlertDeliveryLogOutcome = 'sent' | 'retry' | 'failed' | 'dead_letter' | 'cancelled';

const DELIVERY_FOLLOWUP_LABELS: Record<
  NonNullable<NotificationDeliveryLogEntry['followUp']>,
  string
> = {
  sent: 'Sent later',
  cancelled: 'Cancelled later',
  retried: 'Earlier attempt',
  requeued: 'Retry queued',
};
const DELIVERY_OUTCOME_LABELS: Record<AlertDeliveryLogOutcome, string> = {
  sent: 'Sent',
  retry: 'Retrying',
  dead_letter: 'Failed, retries stopped',
  cancelled: 'Cancelled',
  failed: 'Failed',
};

// One plain-language label per outcome. "Dead letter" is queue jargon; what a
// user needs to know is that Pulse stopped retrying.
export const getAlertDeliveryLogOutcomeLabel = (
  outcome: AlertDeliveryLogOutcome,
  followUp?: NotificationDeliveryLogEntry['followUp'],
) =>
  (followUp ? DELIVERY_FOLLOWUP_LABELS[followUp] : undefined) ??
  DELIVERY_OUTCOME_LABELS[outcome] ??
  'Failed';

export const PARTIAL_EMAIL_LABEL = 'Sent to some';
const PARTIAL_EMAIL_CODE = 'some_recipients_refused';

type DeliveryEvidence = Pick<
  NotificationDeliveryLogEntry,
  'failureClass' | 'connectionIssue' | 'emailRefusal' | 'followUp'
> & { type?: string; success?: boolean; outcome?: string; reason?: string };

const isEmailDeliveryType = (type?: string) => type === 'email' || type === 'email_resolved';
const isAppriseDeliveryType = (type?: string) => type === 'apprise' || type === 'apprise_resolved';

// A successful SMTP transaction can still have a rejected recipient.
// A rejection alone, or the text of a server response, cannot establish that.
export function isPartialEmailDelivery(entry: DeliveryEvidence) {
  if (entry.failureClass !== 'rejected') return false;
  if (entry.reason === PARTIAL_EMAIL_CODE) return !entry.type || entry.type === 'email';
  return entry.success === true && entry.outcome === 'sent' && isEmailDeliveryType(entry.type);
}

const EMAIL_REFUSAL_DIAGNOSES: Record<NotificationEmailRefusal, { label: string; step: string }> = {
  sender: { label: 'Sender refused', step: 'Use a From address this mail server allows.' },
  recipient: {
    label: 'Recipient refused',
    step: 'Check the recipient addresses and sending permissions.',
  },
  message: {
    label: 'Message refused',
    step: 'Check the mail server’s size limit and content rules.',
  },
};

// The filter still describes the whole class. Each attempt can narrow
// that down using the reply or connection problem the sender recorded.
export function getAlertDeliveryLogDiagnosis(entry: DeliveryEvidence) {
  const { failureClass, followUp, connectionIssue, type } = entry;
  if (isPartialEmailDelivery(entry)) {
    return {
      label: PARTIAL_EMAIL_LABEL,
      step: 'Send a test email to check for refused addresses.',
    };
  }
  if (failureClass === 'rejected' && isEmailDeliveryType(type) && entry.emailRefusal) {
    return EMAIL_REFUSAL_DIAGNOSES[entry.emailRefusal];
  }
  if (failureClass === 'connectivity') {
    if (isEmailDeliveryType(type) && entry.emailRefusal === 'recipient') {
      return {
        label: 'Recipient refused',
        step: 'Connection lost before delivery. Check the recipient list.',
      };
    }
    if (connectionIssue === 'dns') {
      return {
        label: 'Name lookup failed',
        step: 'Check the hostname and DNS on the Pulse server.',
      };
    }
    if (connectionIssue === 'refused') {
      return {
        label: 'Connection refused',
        step: 'Check that the service is running on the configured port.',
      };
    }
    if (connectionIssue === 'timeout') {
      return {
        label: 'Timed out',
        step: isAppriseDeliveryType(type)
          ? 'Check for the message, then check the Apprise targets and timeout.'
          : 'Check for the message, then check how quickly the service responds.',
      };
    }
    if (connectionIssue === 'interrupted') {
      return {
        label: followUp === 'sent' ? POSSIBLE_DUPLICATE : 'No complete reply',
        step: 'Check for the message before retrying.',
      };
    }
  }
  return {
    label: getAlertDeliveryLogFailureClassLabel(failureClass ?? 'unknown', followUp),
    step: type
      ? getAlertDeliveryLogNextStep(failureClass ?? 'unknown', type)
      : getAlertDeliveryLogFailureClassGuidance(failureClass ?? 'unknown'),
  };
}

const DELIVERY_FAILURE_CLASS_LABELS: Record<string, string> = {
  authentication: 'Authentication failure',
  rate_limited: 'Rate limited',
  connectivity: 'Connectivity failure',
  tls: 'TLS failure',
  configuration: 'Configuration problem',
  rejected: 'Rejected by destination',
  server_error: 'Destination server error',
};

export const getAlertDeliveryLogFailureClassLabel = (
  failureClass: string,
  followUp?: NotificationDeliveryLogEntry['followUp'],
) =>
  DELIVERY_FAILURE_CLASS_LABELS[failureClass] ??
  (followUp === 'sent' ? POSSIBLE_DUPLICATE : 'Delivery unconfirmed');

export const getAlertDeliveryLogFailureClassGuidance = (failureClass: string) =>
  DELIVERY_FAILURE_CLASS_GUIDANCE[failureClass] ?? DELIVERY_FAILURE_CLASS_GUIDANCE.unknown;

const DELIVERY_NEXT_STEPS: Record<string, string> = {
  authentication: 'Check the login, token and permissions for this destination.',
  rate_limited: 'Wait for the provider’s limit to reset before testing again.',
  tls: 'Check that the certificate is trusted, current and matches the server name.',
  configuration: 'Check the address and required fields in the destination settings.',
};

// A single failure can appear before the delivery health warning. Give the
// operator a first check alongside the attempt, even without a cause filter.
export function getAlertDeliveryLogNextStep(failureClass: string, type: string) {
  if (failureClass in DELIVERY_NEXT_STEPS) return DELIVERY_NEXT_STEPS[failureClass];
  if (failureClass === 'connectivity') {
    return isAppriseDeliveryType(type)
      ? 'Check the Apprise server or local command and the timeout. If a reply was lost, look for the message before retrying.'
      : 'Check the address and port from the Pulse server. If a reply was lost, look for the message before retrying.';
  }
  if (failureClass === 'rejected') {
    return isEmailDeliveryType(type)
      ? 'Check the sender, recipients and message size limit.'
      : 'Check the destination URL, message format and size limit.';
  }
  if (failureClass === 'server_error') {
    return isAppriseDeliveryType(type)
      ? 'Check the Apprise service and its targets. Some targets may already have the message.'
      : 'Check whether the destination service is running and accepting messages.';
  }
  return isEmailDeliveryType(type)
    ? 'Check the inbox before retrying.'
    : 'Check the destination for the message before retrying.';
}

export type AlertDestinationTestFailureClass = (typeof ACTIONABLE_FAILURE_CLASSES)[number];

export type AlertDestinationTestResult = {
  detail?: string;
  failureClass?: AlertDestinationTestFailureClass | null;
  connectionIssue?: NotificationConnectionIssue;
  emailRefusal?: NotificationEmailRefusal;
  someRecipientsRefused?: boolean;
  staleAfterEdit?: boolean;
} & ({ status: 'success' | 'paused'; message?: string } | { status: 'error'; message: string });

export type AlertDestinationTestStatus = AlertDestinationTestResult['status'];

// The banner names the outcome. Only add a next step. A direct test can
// succeed even when Pulse is holding back every live alert.
export function createAlertDestinationTestSentResult(
  type: 'email' | 'apprise' | 'webhook',
  deliveryPaused = false,
): AlertDestinationTestResult {
  if (deliveryPaused) return { status: 'paused' };
  return type === 'email'
    ? { status: 'success', message: 'Check your inbox.' }
    : { status: 'success' };
}

// A test belongs to the settings submitted with it. All three editors and
// first-time setup keep an earlier error for reference, but a late success
// cannot verify an edit. The server's delivery flag is authoritative unless
// we confirmed a change to live delivery while the request was outstanding.
export function beginAlertDestinationTest(
  type: 'email' | 'apprise' | 'webhook',
  deliveryEnabled?: () => boolean | null,
) {
  const enabledAtStart = deliveryEnabled?.();
  let edited = false;
  return {
    edit() {
      edited = true;
    },
    sent(paused = false) {
      if (edited) return null;
      const enabled = deliveryEnabled?.();
      const changed = enabledAtStart != null && enabled != null && enabledAtStart !== enabled;
      return createAlertDestinationTestSentResult(type, changed ? !enabled : paused);
    },
    failed(error: unknown, fallback: string) {
      const { message, detail, failureClass, connectionIssue, code, emailRefusal } = (error ??
        {}) as {
        code?: unknown;
        message?: string;
        detail?: string;
        failureClass?: string;
        connectionIssue?: unknown;
        emailRefusal?: unknown;
      };
      const result = createAlertDestinationTestErrorResult(
        message || fallback,
        detail,
        failureClass,
        connectionIssue,
      );
      if (type === 'email' && result.failureClass === 'rejected' && code === PARTIAL_EMAIL_CODE) {
        result.someRecipientsRefused = true;
      } else if (type === 'email') {
        result.emailRefusal = notificationEmailRefusal(result.failureClass, emailRefusal);
      }
      return edited ? markAlertDestinationTestResultEdited(result) : result;
    },
  };
}

export function getAlertDestinationTestPausedGuidance(canActivate: boolean) {
  return t(canActivate ? 'alerts.delivery.paused.testAction' : 'alerts.delivery.paused.askAdmin');
}

const EMAIL_STARTTLS_REFUSED = /STARTTLS failed: 5\d\d\b/i;

export type AlertEmailTestGuidanceSurface = 'advanced' | 'inline' | 'manual-provider';

/** What to change after a failed test email, where the cause is known to be the email settings. */
export function getAlertEmailTestGuidance(
  result: AlertDestinationTestResult,
  surface: AlertEmailTestGuidanceSurface = 'advanced',
): string | undefined {
  if (result.status !== 'error' || result.someRecipientsRefused) return undefined;
  if (!EMAIL_STARTTLS_REFUSED.test(`${result.message} ${result.detail ?? ''}`)) return undefined;
  const securityStep =
    surface === 'inline'
      ? 'Set Security to TLS/SSL'
      : surface === 'manual-provider'
        ? 'Choose Another mail server above and set Security to TLS/SSL'
        : 'Under Show advanced options, set Security to TLS/SSL';
  return `This mail server does not accept STARTTLS. ${securityStep} if the server offers it. Choose None only for a server on a network you trust, because the message and password are then sent unencrypted.`;
}

const PRIVATE_ADDRESS_BLOCKED =
  /(?:resolves to private IP (\S+?); )?private networks are not allowed by default/i;
export const PRIVATE_WEBHOOK_SETTINGS_URL = '/settings/system-network';

/** Name the one setting that lets Pulse reach a receiver on the user's own network. */
export function getAlertPrivateAddressDiagnosis(result: AlertDestinationTestResult) {
  if (result.status !== 'error' || result.failureClass !== 'configuration') return undefined;
  const blocked = PRIVATE_ADDRESS_BLOCKED.exec(`${result.message} ${result.detail ?? ''}`);
  if (!blocked) return undefined;
  return {
    label: 'Private address blocked',
    step: `Pulse does not send to private addresses until you allow them. If you trust this receiver, add ${blocked[1] ?? 'its address'} to the allowed private IP ranges, save, then test again.`,
  };
}

export const ALERT_DESTINATION_TEST_PASSED_LABEL = 'Test passed';
export const ALERT_DESTINATION_TEST_FAILED_LABEL = 'Test failed';
export const ALERT_DESTINATION_TEST_STALE_NOTE =
  'Settings changed since this test. Send another test to verify.';
export const ALERT_DESTINATION_TEST_DETAILS_LABEL = 'Technical details';
export function getAlertDestinationTestLabel(status: AlertDestinationTestStatus) {
  if (status === 'paused') return t('alerts.delivery.paused.testSent');
  return status === 'success'
    ? ALERT_DESTINATION_TEST_PASSED_LABEL
    : ALERT_DESTINATION_TEST_FAILED_LABEL;
}

export const getAlertDestinationTestDismissLabel = () => t('alerts.delivery.test.dismiss');
export const getAlertDestinationTestDismissDescription = (destination?: string) =>
  destination
    ? t('alerts.delivery.test.dismissFor', { destination })
    : t('alerts.delivery.test.dismissResult');

const ACTIONABLE_TEST_FAILURE_CLASSES: ReadonlySet<string> = new Set(ACTIONABLE_FAILURE_CLASSES);

// Destination test failure classes come solely from the server's authoritative
// notification classifier (ClassifyNotificationFailureError / ClassFromHTTPStatus).
// Never infer classes in the browser from error prose.
export function normalizeAlertDestinationTestFailureClass(
  failureClass?: unknown,
): AlertDestinationTestFailureClass | null {
  const normalized = typeof failureClass === 'string' ? failureClass.trim() : '';
  return ACTIONABLE_TEST_FAILURE_CLASSES.has(normalized)
    ? (normalized as AlertDestinationTestFailureClass)
    : null;
}

export function createAlertDestinationTestErrorResult(
  message: string,
  detail?: string,
  failureClass?: unknown,
  connectionIssue?: unknown,
): AlertDestinationTestResult {
  const normalized = normalizeAlertDestinationTestFailureClass(failureClass);
  const trimmedMessage = message.trim() || 'Test notification failed.';
  const trimmedDetail = detail?.trim() || '';
  return {
    status: 'error',
    message: trimmedMessage,
    detail: trimmedDetail && trimmedDetail !== trimmedMessage ? trimmedDetail : undefined,
    failureClass: normalized,
    connectionIssue: notificationConnectionIssue(normalized, connectionIssue),
  };
}

export const markAlertDestinationTestResultEdited = (
  current: AlertDestinationTestResult | null,
): AlertDestinationTestResult | null =>
  !current || current.status !== 'error'
    ? null
    : current.staleAfterEdit
      ? current
      : { ...current, staleAfterEdit: true };

export type AlertDestinationsDeliveryPausedReason = 'detection_off' | 'not_activated' | 'snoozed';

export const getAlertDestinationsDeliveryPausedTitle = () => t('alerts.delivery.paused.title');
export const getAlertDestinationsDeliveryPausedActionLabel = () =>
  t('alerts.delivery.paused.action');
export const getAlertDestinationsDeliverySetupLinkLabel = () =>
  t('alerts.delivery.paused.setupLink');

// The heading says delivery is paused. Detection is independent of both
// delivery and the current alert count. Only the destinations page offers tests.
export function getAlertDestinationsDeliveryPausedDescription(
  reason: AlertDestinationsDeliveryPausedReason,
  surface: 'destinations' | 'overview' = 'destinations',
  canManageDelivery = true,
) {
  const detection =
    reason === 'detection_off'
      ? t('alerts.delivery.paused.detectionOff')
      : t('alerts.delivery.paused.detectionOn');
  const description =
    reason === 'snoozed' ? `${t('alerts.delivery.paused.reason.snoozed')} ${detection}` : detection;
  const message =
    surface === 'destinations'
      ? `${description} ${t('alerts.delivery.paused.testsOnly')}`
      : description;
  return canManageDelivery ? message : `${message} ${t('alerts.delivery.paused.askAdmin')}`;
}
