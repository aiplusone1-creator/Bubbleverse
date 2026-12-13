import { RequestError } from './requestValidation.ts';

export interface TextRequest {
  model: string;
  messages: Array<{ role: 'system' | 'user'; content: string }>;
  maxTokens: number;
  temperature?: number;
}

export interface TextProvider {
  assertConfigured(): void;
  generateText(request: TextRequest): Promise<string>;
}

export interface GeminiProviderOptions {
  baseUrl?: string;
}

/**
 * Direct Google Gemini API adapter.
 * Uses Google AI Studio's official OpenAI-compatible chat completions endpoint:
 * https://generativelanguage.googleapis.com/v1beta/openai/chat/completions
 * Accepts GEMINI_API_KEY, normalizes model names (removes legacy prefixes),
 * and enforces strict timeout, credit classification, and bounded response parsing.
 * ZERO Lovable dependencies or fallback paths.
 */
export function createGeminiProvider(
  apiKey: string | undefined,
  fetcher: typeof fetch = fetch,
  options: GeminiProviderOptions = {},
): TextProvider {
  const baseUrl = options.baseUrl ?? 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';
  const assertConfigured = () => {
    if (!apiKey) throw new RequestError('Text generation is not configured', 503);
  };
  return {
    assertConfigured,
    async generateText(request) {
      assertConfigured();
      let response: Response;
      const model = request.model === 'story' ? 'gemini-2.5-flash'
        : request.model === 'fast' ? 'gemini-2.5-flash-lite'
        : request.model.replace(/^google\//, '');
      try {
        response = await fetcher(baseUrl, {
          method: 'POST',
          signal: AbortSignal.timeout(45000),
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            messages: request.messages,
            max_tokens: request.maxTokens,
            ...(request.temperature !== undefined ? { temperature: request.temperature } : {}),
          }),
        });
      } catch {
        throw new RequestError('Text provider is unavailable. Please try again later.', 503);
      }
      if (!response.ok) {
        await response.body?.cancel();
        if (response.status === 429) throw new RequestError('Rate limit exceeded. Please try again later.', 429);
        if (response.status === 402 || response.status === 403) {
          throw new RequestError('Generation credits are unavailable.', 402);
        }
        throw new RequestError('Text provider request failed', 502);
      }
      try {
        const data = await response.json();
        const content = data?.choices?.[0]?.message?.content;
        if (typeof content === 'string' && content.trim() && content.length <= 200000) {
          return content.trim();
        }
      } catch {
        /* invalid upstream response; never expose its body */
      }
      throw new RequestError('Invalid text provider response', 502);
    },
  };
}

export interface AnthropicProviderOptions {
  /** Full Messages endpoint, or a base URL the endpoint is appended to. */
  baseUrl?: string;
  /** Model for the logical 'story' tier (full book generation). */
  storyModel?: string;
  /** Model for the logical 'fast' tier (title, plot enhancement). */
  fastModel?: string;
  timeoutMs?: number;
}

export const DEFAULT_ANTHROPIC_STORY_MODEL = 'claude-sonnet-4-5';
export const DEFAULT_ANTHROPIC_FAST_MODEL = 'claude-haiku-4-5';

function anthropicEndpoint(baseUrl?: string): string {
  if (!baseUrl) return 'https://api.anthropic.com/v1/messages';
  const trimmed = baseUrl.replace(/\/+$/, '');
  return trimmed.endsWith('/v1/messages') ? trimmed : `${trimmed}/v1/messages`;
}

/**
 * Direct Anthropic (Claude) Messages API adapter.
 * The key is a server secret (Supabase Edge Function secret ANTHROPIC_API_KEY);
 * it must never reach the browser or a VITE_ variable. Logical model tiers
 * ('story' / 'fast') resolve to configurable Claude models; explicit
 * claude-* model names pass through. No retries: a failed paid call is
 * classified and surfaced, never silently repeated.
 */
export function createAnthropicProvider(
  apiKey: string | undefined,
  fetcher: typeof fetch = fetch,
  options: AnthropicProviderOptions = {},
): TextProvider {
  const endpoint = anthropicEndpoint(options.baseUrl);
  const storyModel = options.storyModel || DEFAULT_ANTHROPIC_STORY_MODEL;
  const fastModel = options.fastModel || DEFAULT_ANTHROPIC_FAST_MODEL;
  const timeoutMs = options.timeoutMs ?? 120000;
  const assertConfigured = () => {
    if (!apiKey) throw new RequestError('Text generation is not configured', 503);
  };
  return {
    assertConfigured,
    async generateText(request) {
      assertConfigured();
      const model = request.model === 'story' ? storyModel
        : request.model === 'fast' ? fastModel
        : request.model.replace(/^anthropic\//, '');
      const system = request.messages.filter(m => m.role === 'system').map(m => m.content).join('\n\n');
      const userMessages = request.messages.filter(m => m.role === 'user');
      const messages = (userMessages.length ? userMessages : [{ role: 'user' as const, content: system }])
        .map(m => ({ role: 'user', content: m.content }));
      let response: Response;
      try {
        response = await fetcher(endpoint, {
          method: 'POST',
          signal: AbortSignal.timeout(timeoutMs),
          headers: {
            'x-api-key': apiKey as string,
            'anthropic-version': '2023-06-01',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            max_tokens: request.maxTokens,
            ...(request.temperature !== undefined ? { temperature: request.temperature } : {}),
            ...(system && userMessages.length ? { system } : {}),
            messages,
          }),
        });
      } catch {
        throw new RequestError('Text provider is unavailable. Please try again later.', 503);
      }
      if (!response.ok) {
        await response.body?.cancel();
        if (response.status === 429) throw new RequestError('Rate limit exceeded. Please try again later.', 429);
        if (response.status === 401 || response.status === 403) {
          throw new RequestError('Text generation is not configured', 503);
        }
        if (response.status === 402) throw new RequestError('Generation credits are unavailable.', 402);
        if (response.status === 529) throw new RequestError('Text provider is unavailable. Please try again later.', 503);
        throw new RequestError('Text provider request failed', 502);
      }
      try {
        const data = await response.json();
        const blocks = Array.isArray(data?.content) ? data.content : [];
        const content = blocks
          .filter((block: { type?: string }) => block?.type === 'text')
          .map((block: { text?: string }) => typeof block.text === 'string' ? block.text : '')
          .join('')
          .trim();
        if (content && content.length <= 200000) return content;
      } catch {
        /* invalid upstream response; never expose its body */
      }
      throw new RequestError('Invalid text provider response', 502);
    },
  };
}

/**
 * Provider selection for the Edge Function composition roots.
 * Claude is used when ANTHROPIC_API_KEY is set (or TEXT_PROVIDER=anthropic);
 * TEXT_PROVIDER=gemini forces the Gemini adapter as a rollback path.
 * With no key configured the returned provider fails closed with 503
 * before any quota is reserved.
 */
export function createConfiguredTextProvider(
  getEnv: (name: string) => string | undefined,
  fetcher: typeof fetch = fetch,
): TextProvider {
  const selected = getEnv('TEXT_PROVIDER')?.trim().toLowerCase();
  const anthropicKey = getEnv('ANTHROPIC_API_KEY')?.trim() || undefined;
  if (selected === 'anthropic' || (selected !== 'gemini' && anthropicKey)) {
    return createAnthropicProvider(anthropicKey, fetcher, {
      baseUrl: getEnv('ANTHROPIC_BASE_URL')?.trim() || undefined,
      storyModel: getEnv('CLAUDE_STORY_MODEL')?.trim() || undefined,
      fastModel: getEnv('CLAUDE_FAST_MODEL')?.trim() || undefined,
    });
  }
  return createGeminiProvider(getEnv('GEMINI_API_KEY')?.trim() || undefined, fetcher);
}

// Canonical export for text generation provider
export const createTextProvider = createGeminiProvider;
