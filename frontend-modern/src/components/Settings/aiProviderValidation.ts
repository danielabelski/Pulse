import type { AIProviderCredentialsFormState } from '@/components/Settings/aiSettingsModel';
import type { AIProvider } from '@/types/ai';
import { getAIProviderDisplayName } from '@/utils/aiProviderPresentation';

const KEY_PROVIDERS = [
  'anthropic',
  'openai',
  'openrouter',
  'deepseek',
  'zai',
  'groq',
  'mistral',
  'cerebras',
  'together',
  'fireworks',
  'gemini',
] as const;

export type AIProviderApiKeyEntry = {
  provider: (typeof KEY_PROVIDERS)[number];
  field: `${(typeof KEY_PROVIDERS)[number]}ApiKey` & keyof AIProviderCredentialsFormState;
  payloadKey: `${(typeof KEY_PROVIDERS)[number]}_api_key`;
};

export const AI_PROVIDER_API_KEYS: readonly AIProviderApiKeyEntry[] = KEY_PROVIDERS.map(
  (provider) => ({ provider, field: `${provider}ApiKey`, payloadKey: `${provider}_api_key` }),
);

export type AIProviderUrlKind = 'ollama' | 'openai' | 'zai';

export interface AIProviderFieldIssue {
  message: string;
  actionLabel?: string;
  suggestedValue?: string;
  targetProvider?: AIProvider;
}

export const getAIProviderApiKeyEntry = (provider: AIProvider): AIProviderApiKeyEntry | undefined =>
  AI_PROVIDER_API_KEYS.find((entry) => entry.provider === provider);

const HTTP_SCHEME_RE = /^https?:\/\//i;
const DUP_HTTP_SCHEME_RE = /^https?:\/\/(https?:\/\/.+)$/i;
const SCHEME_PREFIX_RE = /^[a-zA-Z][a-zA-Z\d+.-]*:/;
const HOST_PORT_RE = /^(?:[a-zA-Z\d.-]+|\[[0-9a-fA-F:]+\]):\d+(?:[/?#]|$)/;
const WRAPPED_RE = /^(?:(["'`])(.+)\1|<([^<>]+)>)$/;
const EMBEDDED_HTTP_URL_RE = /https?:\/\/[^\s"'`<>]+/gi;
const PLACEHOLDER_TOKEN_RE = /<[a-z0-9_.-]+>|\{[a-z0-9_.-]+\}/i;
const PLACEHOLDER_HOST_RE =
  /^(?:your[-_](?:ollama|server|host|endpoint|gateway|base[-_]?url)(?:[-_]here)?|replace[-_]?me)$/i;
const PLACEHOLDER_KEY_RE =
  /^(?:your[-_]?api[-_]?key(?:[-_]?here)?|api[-_]?key(?:[-_]?here)?|replace[-_]?me|sk-ant-\.\.\.|sk-or-\.\.\.|sk-\.\.\.|gsk_\.\.\.|aiza\.\.\.)$/i;
const OLLAMA_ENDPOINT_SUFFIX_RE =
  /(?:\/(?:api\/(?:tags|version|chat|generate|show|pull|ps|embeddings|embed)|v1(?:\/(?:chat\/completions|completions|models))?))+$/i;
const OPENAI_MODELS_SUFFIX_RE = /\/models$/i;
const ENV_ASSIGN_RE = /^(?:export\s+)?[A-Z][A-Z0-9_]{1,63}\s*=\s*(.+)$/;
const HEADER_PREFIX_RE = /^(?:(?:authorization|x-api-key|api-key)\s*:\s*)?(?:bearer\s+)?(.+)$/i;

const URL_LABELS: Record<AIProviderUrlKind, string> = {
  ollama: 'Ollama server URL',
  openai: 'OpenAI custom base URL',
  zai: 'Z.ai custom base URL',
};

const FOREIGN_KEY_PREFIXES: ReadonlyArray<[AIProvider, (key: string) => boolean]> = [
  ['anthropic', (k) => k.startsWith('sk-ant-')],
  ['openrouter', (k) => k.startsWith('sk-or-')],
  ['groq', (k) => k.startsWith('gsk_')],
  ['gemini', (k) => k.startsWith('AIza') && k.length >= 20],
  ['openai', (k) => k.startsWith('sk-proj-') || k.startsWith('sk-svcacct-')],
];

const articleFor = (word: string) => (/^[aeiou]/i.test(word) ? 'an' : 'a');
const hasControlChar = (value: string) =>
  [...value].some((ch) => ch.charCodeAt(0) <= 0x1f || ch.charCodeAt(0) === 0x7f);
const isLocalHost = (host: string) =>
  host === 'localhost' ||
  /\.(?:localhost|local|internal)$/.test(host) ||
  host.startsWith('[') ||
  /^(?:\d{1,3}\.){3}\d{1,3}$/.test(host);

const fieldIssue = (
  message: string,
  actionLabel?: string,
  suggestedValue?: string,
  targetProvider?: AIProvider,
): AIProviderFieldIssue => ({
  message,
  ...(actionLabel && suggestedValue ? { actionLabel, suggestedValue } : {}),
  ...(targetProvider ? { targetProvider } : {}),
});

function unwrapApiKey(raw: string): string {
  let current = raw.trim();
  for (let step = 0; step < 3; step += 1) {
    const prev = current;
    current = current.replace(/;+$/, '').trim();
    current = ENV_ASSIGN_RE.exec(current)?.[1].trim() ?? current;
    const wrapped = WRAPPED_RE.exec(current);
    if (wrapped) current = (wrapped[2] ?? wrapped[3] ?? '').trim();
    if (/^(?:(?:authorization|x-api-key|api-key)\s*:|bearer\s+\S)/i.test(current)) {
      current = HEADER_PREFIX_RE.exec(current)?.[1].trim() ?? current;
    }
    if (current === prev) break;
  }
  return current;
}

export function getAIProviderApiKeyIssue(
  provider: AIProvider,
  rawValue: string,
  options: { allowForeignKeyPrefix?: boolean; switchActionPrefix?: 'Switch to' | 'Move to' } = {},
): AIProviderFieldIssue | null {
  const trimmed = rawValue.trim();
  if (!trimmed) return null;
  const unwrapped = unwrapApiKey(trimmed);
  if (!unwrapped || hasControlChar(unwrapped)) {
    return fieldIssue('API key cannot contain control characters or line breaks.');
  }
  if (HTTP_SCHEME_RE.test(unwrapped)) return fieldIssue('Enter an API key, not a URL.');
  if (
    PLACEHOLDER_TOKEN_RE.test(unwrapped) ||
    PLACEHOLDER_KEY_RE.test(unwrapped) ||
    unwrapped.includes('...') ||
    unwrapped.includes('…')
  ) {
    return fieldIssue('Replace the placeholder with your actual API key.');
  }
  if (/\s/.test(unwrapped)) return fieldIssue('API key cannot contain spaces.');

  const detected = options.allowForeignKeyPrefix
    ? undefined
    : FOREIGN_KEY_PREFIXES.find(([, match]) => match(unwrapped))?.[0];
  const foreign = detected && detected !== provider ? detected : undefined;
  const targetName = foreign ? getAIProviderDisplayName(foreign) || foreign : '';
  const currentName = getAIProviderDisplayName(provider) || provider;

  if (unwrapped !== trimmed) {
    return foreign
      ? fieldIssue(
          `Paste only the API key without header or shell syntax. This looks like ${articleFor(targetName)} ${targetName} key, not ${currentName}.`,
          `Use key in ${targetName}`,
          unwrapped,
          foreign,
        )
      : fieldIssue(
          'Paste only the API key, without header, variable, or quotes.',
          'Use key',
          unwrapped,
        );
  }
  if (foreign) {
    return fieldIssue(
      `This looks like ${articleFor(targetName)} ${targetName} API key, not ${currentName}.`,
      `${options.switchActionPrefix ?? 'Switch to'} ${targetName}`,
      trimmed,
      foreign,
    );
  }
  return null;
}

function resolveProviderUrl(kind: AIProviderUrlKind, candidate: string): string | undefined {
  let current = candidate.trim();
  for (let step = 0; step < 3; step += 1) {
    const issue = validateProviderUrl(kind, current, false);
    if (!issue) return current;
    if (!issue.suggestedValue || issue.suggestedValue === current) return undefined;
    current = issue.suggestedValue;
  }
  return validateProviderUrl(kind, current, false) ? undefined : current;
}

function validateProviderUrl(
  kind: AIProviderUrlKind,
  rawValue: string,
  allowNested: boolean,
  required = false,
): AIProviderFieldIssue | null {
  const label = URL_LABELS[kind];
  const trimmed = rawValue.trim();
  if (!trimmed) return required ? fieldIssue(`Enter ${articleFor(label)} ${label}.`) : null;

  if (hasControlChar(trimmed) || /\s/.test(trimmed)) {
    const matches = allowNested ? trimmed.match(EMBEDDED_HTTP_URL_RE) : null;
    const suggested =
      matches?.length === 1
        ? resolveProviderUrl(kind, matches[0].replace(/[),.;:]+$/, ''))
        : undefined;
    return suggested
      ? fieldIssue('Paste only the server URL, not the full command.', 'Use URL', suggested)
      : fieldIssue(`${label} cannot contain spaces or line breaks.`);
  }

  const wrapped = WRAPPED_RE.exec(trimmed);
  const unwrapped = wrapped?.[2] ?? wrapped?.[3];
  const dupScheme = DUP_HTTP_SCHEME_RE.exec(trimmed)?.[1];
  const repaired = unwrapped && HTTP_SCHEME_RE.test(unwrapped) ? unwrapped : dupScheme;
  if (repaired) {
    return fieldIssue(
      dupScheme
        ? `${label} starts with a duplicate scheme.`
        : `Remove surrounding quotes or brackets from ${label}.`,
      'Use URL',
      allowNested ? resolveProviderUrl(kind, repaired) : undefined,
    );
  }

  if (!HTTP_SCHEME_RE.test(trimmed)) {
    const looksLikeHost =
      (!SCHEME_PREFIX_RE.test(trimmed) || HOST_PORT_RE.test(trimmed)) && !trimmed.startsWith('//');
    const bareHost = trimmed.split(/[/?#]/, 1)[0].split(':', 1)[0].toLowerCase();
    const scheme = kind === 'ollama' || isLocalHost(bareHost) ? 'http://' : 'https://';
    return fieldIssue(
      `${label} must start with http:// or https://.`,
      `Add ${scheme}`,
      looksLikeHost && allowNested ? resolveProviderUrl(kind, `${scheme}${trimmed}`) : undefined,
    );
  }

  if (PLACEHOLDER_TOKEN_RE.test(trimmed)) {
    return fieldIssue(`Replace the placeholder in ${label} with your actual server address.`);
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return fieldIssue(`Enter a valid http:// or https:// ${label}.`);
  }
  const host = parsed.hostname.toLowerCase();
  if (!host) return fieldIssue(`${label} must include a hostname.`);
  if (PLACEHOLDER_HOST_RE.test(host)) {
    return fieldIssue(`Replace the placeholder in ${label} with your actual server address.`);
  }
  const authority = trimmed.slice(trimmed.indexOf('://') + 3).split(/[/?#]/, 1)[0];
  if (parsed.username || parsed.password || authority.includes('@')) {
    return fieldIssue(
      kind === 'ollama'
        ? 'Remove credentials (user:pass@) from the Ollama server URL. Use the Username and Password fields below instead.'
        : `Remove credentials (user:pass@) from ${label}.`,
    );
  }

  const hasQuery = kind === 'ollama' && parsed.search.length > 1;
  const hasFragment = parsed.hash.length > 1;
  if (hasQuery || hasFragment) {
    const cut = Math.min(
      hasQuery ? trimmed.indexOf('?') : Infinity,
      hasFragment ? trimmed.indexOf('#') : Infinity,
    );
    const [detail, action] =
      hasQuery && hasFragment
        ? ['a query string or #fragment', 'Remove query & fragment']
        : hasQuery
          ? ['a query string', 'Remove query']
          : ['a #fragment', 'Remove fragment'];
    return fieldIssue(
      `${label} cannot include ${detail}.`,
      action,
      cut < Infinity ? trimmed.slice(0, cut) : undefined,
    );
  }

  const cleanPath = parsed.pathname.replace(/\/+$/, '');
  if (kind === 'ollama' && OLLAMA_ENDPOINT_SUFFIX_RE.test(cleanPath)) {
    const stripped = trimmed.replace(/\/+$/, '').replace(OLLAMA_ENDPOINT_SUFFIX_RE, '');
    return fieldIssue(
      'Use the base Ollama server URL without an API endpoint path. Pulse appends /api endpoints automatically.',
      'Use base URL',
      stripped && stripped !== trimmed ? stripped : undefined,
    );
  }
  if (kind !== 'ollama' && OPENAI_MODELS_SUFFIX_RE.test(cleanPath)) {
    const q = trimmed.indexOf('?');
    const [base, query] = q === -1 ? [trimmed, ''] : [trimmed.slice(0, q), trimmed.slice(q)];
    const stripped = `${base.replace(/\/+$/, '').replace(OPENAI_MODELS_SUFFIX_RE, '')}${query}`;
    return fieldIssue(
      'Use the base API URL without /models. Pulse appends /chat/completions and /models automatically.',
      'Use base URL',
      stripped && stripped !== trimmed ? stripped : undefined,
    );
  }
  return null;
}

export const getAIProviderUrlIssue = (
  kind: AIProviderUrlKind,
  rawValue: string,
  options: { required?: boolean } = {},
): AIProviderFieldIssue | null => validateProviderUrl(kind, rawValue, true, options.required);

export function getAIProviderFormValidationIssue(
  form: AIProviderCredentialsFormState,
): { provider: AIProvider; message: string } | null {
  for (const { provider, field } of AI_PROVIDER_API_KEYS) {
    const issue = getAIProviderApiKeyIssue(provider, String(form[field]), {
      allowForeignKeyPrefix: provider === 'openai' && Boolean(form.openaiBaseUrl.trim()),
    });
    if (issue) return { provider, message: issue.message };
  }
  for (const [provider, value] of [
    ['ollama', form.ollamaBaseUrl],
    ['openai', form.openaiBaseUrl],
    ['zai', form.zaiBaseUrl],
  ] as const) {
    const issue = getAIProviderUrlIssue(provider, value);
    if (issue) return { provider, message: issue.message };
  }
  return null;
}
