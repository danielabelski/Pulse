import { MemoryRouter, Route } from '@solidjs/router';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@solidjs/testing-library';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AISettings as AISettingsType } from '@/types/ai';
import { AISettings } from '../AISettings';

const {
  getSettingsMock,
  updateSettingsMock,
  getModelsMock,
  testProviderMock,
  getPatrolCostPreviewMock,
  getPatrolModelGuidanceMock,
  notificationErrorMock,
  notificationSuccessMock,
  notificationWarningMock,
} = vi.hoisted(() => ({
  getSettingsMock: vi.fn(),
  updateSettingsMock: vi.fn(),
  getModelsMock: vi.fn(),
  testProviderMock: vi.fn(),
  getPatrolCostPreviewMock: vi.fn(),
  getPatrolModelGuidanceMock: vi.fn(),
  notificationErrorMock: vi.fn(),
  notificationSuccessMock: vi.fn(),
  notificationWarningMock: vi.fn(),
}));

vi.mock('@/api/ai', () => ({
  AIAPI: {
    getSettings: getSettingsMock,
    updateSettings: updateSettingsMock,
    getModels: getModelsMock,
    testProvider: testProviderMock,
    testConnection: vi.fn(),
    signOutChatGPT: vi.fn(),
  },
}));

vi.mock('@/api/aiPatrolCost', () => ({
  getPatrolCostPreview: getPatrolCostPreviewMock,
  getPatrolModelGuidance: getPatrolModelGuidanceMock,
}));

vi.mock('@/api/patrol', () => ({
  runPatrolModelReadiness: vi.fn(),
}));

vi.mock('@/stores/notifications', () => ({
  notificationStore: {
    success: notificationSuccessMock,
    error: notificationErrorMock,
    warning: notificationWarningMock,
    info: vi.fn(),
  },
}));

vi.mock('@/stores/license', () => ({
  hasFeature: () => true,
  loadRuntimeCapabilities: vi.fn(),
  getRuntimeCapabilityBlock: () => undefined,
  runtimeCapabilities: () => null,
}));

vi.mock('@/stores/aiAvailability', () => ({
  aiAvailabilityStore: {
    refreshEnabledFromServer: vi.fn(),
  },
}));

vi.mock('@/stores/aiRuntimeState', () => ({
  aiRuntimeModels: () => [],
  aiRuntimeModelsError: () => '',
  loadAIRuntimeModels: vi.fn().mockResolvedValue(undefined),
  syncAIRuntimeSettings: vi.fn(),
  clearAIRuntimeModels: vi.fn(),
}));

function makeSettings(overrides: Partial<AISettingsType> = {}): AISettingsType {
  return {
    enabled: false,
    configured: false,
    model: '',
    patrol_model: '',
    auto_fix_model: '',
    auth_method: 'api_key',
    patrol_interval_minutes: 360,
    alert_triggered_analysis: true,
    patrol_auto_fix: false,
    anthropic_configured: false,
    openai_configured: false,
    openrouter_configured: false,
    deepseek_configured: false,
    gemini_configured: false,
    ollama_configured: false,
    ollama_base_url: '',
    ollama_keep_alive: '',
    openai_base_url: '',
    custom_context: '',
    oauth_connected: false,
    configured_providers: [],
    providers: [],
    ...overrides,
  };
}

function renderProviderSettings() {
  return render(() => (
    <MemoryRouter>
      <Route path="*" component={() => <AISettings page="provider" />} />
    </MemoryRouter>
  ));
}

describe('AISettings provider input validation and repairs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getModelsMock.mockResolvedValue([]);
    getPatrolCostPreviewMock.mockResolvedValue(null);
    getPatrolModelGuidanceMock.mockResolvedValue(null);
    testProviderMock.mockResolvedValue({ success: true, message: 'OK' });
    updateSettingsMock.mockImplementation(async (payload: Record<string, unknown>) =>
      makeSettings({
        enabled: Boolean(payload.enabled),
        configured: true,
        anthropic_configured: Boolean(payload.anthropic_api_key),
        openai_configured: Boolean(payload.openai_api_key),
        ollama_configured: Boolean(payload.ollama_base_url),
        ollama_base_url: String(payload.ollama_base_url ?? ''),
        configured_providers: payload.ollama_base_url
          ? ['ollama']
          : payload.openai_api_key
            ? ['openai']
            : ['anthropic'],
      }),
    );
  });

  afterEach(cleanup);

  it('catches wrapped/wrong-provider API keys and Ollama endpoint paths in Provider Configuration, repairs in one click, and blocks invalid saves', async () => {
    getSettingsMock.mockResolvedValue(makeSettings());
    renderProviderSettings();

    const anthropicInput = (await screen.findByLabelText('Anthropic API key')) as HTMLInputElement;
    fireEvent.input(anthropicInput, {
      target: { value: 'export ANTHROPIC_API_KEY="sk-ant-api03-clean123";' },
    });

    expect(anthropicInput).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Paste only the API key, without header, variable, or quotes.',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Save provider settings' }));
    expect(updateSettingsMock).not.toHaveBeenCalled();
    expect(notificationErrorMock).toHaveBeenCalledWith(
      'Paste only the API key, without header, variable, or quotes.',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Use key' }));
    expect(anthropicInput.value).toBe('sk-ant-api03-clean123');
    expect(anthropicInput).not.toHaveAttribute('aria-invalid');

    // Expand OpenAI and paste a Groq key -> Move to Groq clears OpenAI, fills Groq, and expands Groq.
    fireEvent.click(screen.getByRole('button', { name: /^OpenAI/ }));
    const openaiInput = (await screen.findByLabelText('OpenAI API key')) as HTMLInputElement;
    fireEvent.input(openaiInput, { target: { value: 'gsk_1234567890abcdef' } });
    expect(screen.getByRole('alert')).toHaveTextContent(
      'This looks like a Groq API key, not OpenAI.',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Move to Groq' }));
    expect(openaiInput.value).toBe('');
    const groqInput = (await screen.findByLabelText('Groq API key')) as HTMLInputElement;
    expect(groqInput.value).toBe('gsk_1234567890abcdef');

    // Expand Ollama, paste a curl /api/tags snippet, and repair with Use URL.
    fireEvent.click(screen.getByRole('button', { name: /^Ollama/ }));
    const ollamaInput = (await screen.findByLabelText('Ollama server URL')) as HTMLInputElement;
    fireEvent.input(ollamaInput, {
      target: { value: 'curl http://192.168.1.50:11434/api/tags' },
    });
    expect(ollamaInput).toHaveAttribute('aria-invalid', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Use URL' }));
    expect(ollamaInput.value).toBe('http://192.168.1.50:11434');
    expect(ollamaInput).not.toHaveAttribute('aria-invalid');
  });

  it('preserves a saved remote Ollama URL in the Enable AI modal and validates pasted keys and URLs before submit', async () => {
    getSettingsMock.mockResolvedValue(
      makeSettings({
        ollama_base_url: 'http://192.168.1.50:11434',
      }),
    );
    renderProviderSettings();

    const enableToggle = await screen.findByRole('button', { name: /Enable Pulse Intelligence/i });
    fireEvent.click(enableToggle);

    const dialog = screen.getByRole('dialog');
    const keyInput = (await within(dialog).findByLabelText(
      'Anthropic API Key',
    )) as HTMLInputElement;
    fireEvent.input(keyInput, { target: { value: 'Authorization: Bearer sk-or-v1-abc123' } });
    expect(keyInput).toHaveAttribute('aria-invalid', 'true');
    expect(within(dialog).getByRole('alert')).toHaveTextContent(
      'Paste only the API key without header or shell syntax. This looks like an OpenRouter key, not Anthropic.',
    );

    const submitButton = within(dialog).getByRole('button', { name: /Enable/i });
    expect(submitButton).toBeDisabled();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Use key in OpenRouter' }));
    await waitFor(() => {
      expect(within(dialog).getByLabelText('OpenRouter API Key')).toHaveValue('sk-or-v1-abc123');
    });
    expect(submitButton).toBeEnabled();

    // Switch to Ollama and confirm the saved remote URL was preserved.
    fireEvent.click(within(dialog).getByRole('button', { name: /Ollama/i }));
    const modalOllamaInput = (await within(dialog).findByLabelText(
      'Ollama Server URL',
    )) as HTMLInputElement;
    expect(modalOllamaInput.value).toBe('http://192.168.1.50:11434');

    // Append /v1/chat/completions -> disables submit and repairs with Use base URL.
    fireEvent.input(modalOllamaInput, {
      target: { value: 'http://192.168.1.50:11434/v1/chat/completions' },
    });
    expect(modalOllamaInput).toHaveAttribute('aria-invalid', 'true');
    expect(submitButton).toBeDisabled();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Use base URL' }));
    expect(modalOllamaInput.value).toBe('http://192.168.1.50:11434');
    expect(submitButton).toBeEnabled();
  });

  it('allows foreign-prefix API keys in the Enable AI modal when a custom OpenAI base URL is already saved', async () => {
    getSettingsMock.mockResolvedValue(
      makeSettings({
        openai_base_url: 'https://gateway.internal/v1',
      }),
    );
    renderProviderSettings();

    fireEvent.click(await screen.findByRole('button', { name: /Enable Pulse Intelligence/i }));
    const dialog = screen.getByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: /OpenAI/i }));

    const keyInput = (await within(dialog).findByLabelText('OpenAI API Key')) as HTMLInputElement;
    fireEvent.input(keyInput, { target: { value: 'sk-ant-gateway-token' } });

    expect(keyInput).not.toHaveAttribute('aria-invalid');
    const submitButton = within(dialog).getByRole('button', { name: /Enable/i });
    expect(submitButton).toBeEnabled();

    fireEvent.click(submitButton);
    await waitFor(() => {
      expect(updateSettingsMock).toHaveBeenCalledWith({
        enabled: true,
        openai_api_key: 'sk-ant-gateway-token',
      });
    });
  });
});
