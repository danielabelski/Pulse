import { describe, expect, it } from 'vitest';
import type { AIProviderCredentialsFormState } from '../aiSettingsModel';
import {
  getAIProviderApiKeyIssue,
  getAIProviderFormValidationIssue,
  getAIProviderUrlIssue,
} from '../aiProviderValidation';

function makeForm(
  overrides: Partial<AIProviderCredentialsFormState> = {},
): AIProviderCredentialsFormState {
  return {
    anthropicApiKey: '',
    openaiApiKey: '',
    openrouterApiKey: '',
    deepseekApiKey: '',
    zaiApiKey: '',
    groqApiKey: '',
    mistralApiKey: '',
    cerebrasApiKey: '',
    togetherApiKey: '',
    fireworksApiKey: '',
    geminiApiKey: '',
    ollamaBaseUrl: 'http://localhost:11434',
    ollamaKeepAlive: '',
    ollamaUsername: '',
    ollamaPassword: '',
    clearOllamaPassword: false,
    openaiBaseUrl: '',
    zaiBaseUrl: '',
    codexSubscriptionEnabled: false,
    claudeSubscriptionEnabled: false,
    ...overrides,
  };
}

describe('aiProviderValidation', () => {
  it('catches wrapped, placeholder, malformed, and wrong-provider API keys', () => {
    expect(getAIProviderApiKeyIssue('anthropic', '')).toBeNull();
    expect(getAIProviderApiKeyIssue('anthropic', 'sk-ant-api03-valid123456')).toBeNull();

    expect(
      getAIProviderApiKeyIssue('anthropic', 'export ANTHROPIC_API_KEY="sk-ant-api03-clean123";'),
    ).toEqual({
      message: 'Paste only the API key, without header, variable, or quotes.',
      actionLabel: 'Use key',
      suggestedValue: 'sk-ant-api03-clean123',
    });

    expect(getAIProviderApiKeyIssue('anthropic', 'Authorization: Bearer sk-or-v1-abc123')).toEqual({
      message:
        'Paste only the API key without header or shell syntax. This looks like an OpenRouter key, not Anthropic.',
      actionLabel: 'Use key in OpenRouter',
      suggestedValue: 'sk-or-v1-abc123',
      targetProvider: 'openrouter',
    });

    expect(
      getAIProviderApiKeyIssue('openai', 'sk-ant-api03-xyz', { switchActionPrefix: 'Move to' }),
    ).toEqual({
      message: 'This looks like an Anthropic API key, not OpenAI.',
      actionLabel: 'Move to Anthropic',
      suggestedValue: 'sk-ant-api03-xyz',
      targetProvider: 'anthropic',
    });

    expect(
      getAIProviderApiKeyIssue('openai', 'sk-ant-api03-xyz', {
        allowForeignKeyPrefix: true,
      }),
    ).toBeNull();

    expect(getAIProviderApiKeyIssue('anthropic', 'gsk_1234567890abcdef')?.targetProvider).toBe(
      'groq',
    );
    expect(
      getAIProviderApiKeyIssue('anthropic', 'AIzaSyD1234567890abcdef123')?.targetProvider,
    ).toBe('gemini');
    expect(getAIProviderApiKeyIssue('gemini', 'sk-proj-1234567890')?.targetProvider).toBe('openai');
    expect(getAIProviderApiKeyIssue('anthropic', '<your-api-key>')?.message).toContain(
      'placeholder',
    );
    expect(getAIProviderApiKeyIssue('anthropic', 'sk-ant-...')?.message).toContain('placeholder');
    expect(
      getAIProviderApiKeyIssue('anthropic', 'https://console.anthropic.com/settings/keys')?.message,
    ).toBe('Enter an API key, not a URL.');
    expect(getAIProviderApiKeyIssue('anthropic', 'sk-ant-123 extra')?.message).toBe(
      'API key cannot contain spaces.',
    );
    expect(getAIProviderApiKeyIssue('anthropic', 'sk-ant-123\nline2')?.message).toContain(
      'control characters or line breaks',
    );
  });

  it('catches Ollama, OpenAI, and Z.ai base URL setup mistakes with one-click repairs and proper articles', () => {
    expect(getAIProviderUrlIssue('ollama', 'http://192.168.1.50:11434')).toBeNull();
    expect(
      getAIProviderUrlIssue(
        'openai',
        'https://my-resource.openai.azure.com/openai/v1?api-version=2024-10-21',
      ),
    ).toBeNull();
    expect(
      getAIProviderUrlIssue('openai', 'https://api.together.xyz/v1/chat/completions'),
    ).toBeNull();

    expect(getAIProviderUrlIssue('ollama', '', { required: true })?.message).toBe(
      'Enter an Ollama server URL.',
    );
    expect(getAIProviderUrlIssue('openai', '', { required: true })?.message).toBe(
      'Enter an OpenAI custom base URL.',
    );
    expect(getAIProviderUrlIssue('zai', '', { required: true })?.message).toBe(
      'Enter a Z.ai custom base URL.',
    );

    expect(getAIProviderUrlIssue('ollama', '192.168.1.50:11434')).toEqual({
      message: 'Ollama server URL must start with http:// or https://.',
      actionLabel: 'Add http://',
      suggestedValue: 'http://192.168.1.50:11434',
    });

    expect(getAIProviderUrlIssue('openai', 'api.together.xyz/v1')).toEqual({
      message: 'OpenAI custom base URL must start with http:// or https://.',
      actionLabel: 'Add https://',
      suggestedValue: 'https://api.together.xyz/v1',
    });

    expect(getAIProviderUrlIssue('ollama', 'curl http://192.168.1.50:11434/api/tags')).toEqual({
      message: 'Paste only the server URL, not the full command.',
      actionLabel: 'Use URL',
      suggestedValue: 'http://192.168.1.50:11434',
    });

    expect(getAIProviderUrlIssue('ollama', 'http://http://192.168.1.50:11434')).toEqual({
      message: 'Ollama server URL starts with a duplicate scheme.',
      actionLabel: 'Use URL',
      suggestedValue: 'http://192.168.1.50:11434',
    });

    expect(getAIProviderUrlIssue('ollama', '"http://192.168.1.50:11434"')).toEqual({
      message: 'Remove surrounding quotes or brackets from Ollama server URL.',
      actionLabel: 'Use URL',
      suggestedValue: 'http://192.168.1.50:11434',
    });

    expect(
      getAIProviderUrlIssue('ollama', 'http://192.168.1.50:11434/v1/chat/completions'),
    ).toEqual({
      message:
        'Use the base Ollama server URL without an API endpoint path. Pulse appends /api endpoints automatically.',
      actionLabel: 'Use base URL',
      suggestedValue: 'http://192.168.1.50:11434',
    });

    expect(getAIProviderUrlIssue('zai', 'https://api.z.ai/api/coding/paas/v4/models')).toEqual({
      message:
        'Use the base API URL without /models. Pulse appends /chat/completions and /models automatically.',
      actionLabel: 'Use base URL',
      suggestedValue: 'https://api.z.ai/api/coding/paas/v4',
    });

    expect(getAIProviderUrlIssue('ollama', 'http://192.168.1.50:11434?foo=bar')).toEqual({
      message: 'Ollama server URL cannot include a query string.',
      actionLabel: 'Remove query',
      suggestedValue: 'http://192.168.1.50:11434',
    });

    expect(
      getAIProviderUrlIssue('ollama', 'http://user:pass@192.168.1.50:11434')?.message,
    ).toContain('Username and Password fields below');
    expect(getAIProviderUrlIssue('ollama', 'http://<ollama-host>:11434')?.message).toContain(
      'placeholder',
    );
  });

  it('finds form-level provider validation issues while allowing foreign keys on custom OpenAI endpoints', () => {
    expect(getAIProviderFormValidationIssue(makeForm())).toBeNull();
    expect(
      getAIProviderFormValidationIssue(
        makeForm({
          openaiBaseUrl: 'https://gateway.internal/v1',
          openaiApiKey: 'sk-ant-gateway-token',
        }),
      ),
    ).toBeNull();
    expect(
      getAIProviderFormValidationIssue(
        makeForm({
          ollamaBaseUrl: 'http://192.168.1.50:11434/api/tags',
        }),
      ),
    ).toEqual({
      provider: 'ollama',
      message:
        'Use the base Ollama server URL without an API endpoint path. Pulse appends /api endpoints automatically.',
    });
  });
});
