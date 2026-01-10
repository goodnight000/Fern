/**
 * OpenRouter client configuration for Fern AI
 */

import OpenAI from 'openai';

let openRouterClient: OpenAI | null = null;

/**
 * Available models through OpenRouter
 */
export const MODELS = {
  /** Primary model for complex reasoning */
  PRIMARY: 'openai/gpt-5.2',
  /** First fallback option */
  FALLBACK_1: 'openai/gpt-4o',
  /** Second fallback option */
  FALLBACK_2: 'anthropic/claude-3.5-sonnet',
  /** Fast model for simple tasks */
  FAST: 'openai/gpt-4o-mini',
} as const;

export type ModelId = (typeof MODELS)[keyof typeof MODELS];

/**
 * Get the OpenRouter client instance (singleton pattern)
 */
export function getOpenRouterClient(): OpenAI {
  if (!openRouterClient) {
    const apiKey = process.env['OPENROUTER_API_KEY'];

    if (!apiKey) {
      throw new Error(
        'Missing OPENROUTER_API_KEY environment variable. ' +
          'Please set it to your OpenRouter API key.'
      );
    }

    openRouterClient = new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey,
      defaultHeaders: {
        'HTTP-Referer': 'https://fern.app',
        'X-Title': 'Fern',
      },
    });
  }
  return openRouterClient;
}

/**
 * Create a new OpenRouter client with custom options
 */
export function createOpenRouterClient(
  apiKey: string,
  options?: Partial<ConstructorParameters<typeof OpenAI>[0]>
): OpenAI {
  return new OpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey,
    defaultHeaders: {
      'HTTP-Referer': 'https://fern.app',
      'X-Title': 'Fern',
    },
    ...options,
  });
}

/**
 * Reset the singleton client (useful for testing)
 */
export function resetOpenRouterClient(): void {
  openRouterClient = null;
}

/**
 * Chat completion with automatic fallback
 */
export async function chatCompletion(
  messages: OpenAI.Chat.ChatCompletionMessageParam[],
  options?: {
    model?: ModelId;
    temperature?: number;
    maxTokens?: number;
    stream?: boolean;
  }
): Promise<OpenAI.Chat.ChatCompletion> {
  const client = getOpenRouterClient();
  const model = options?.model ?? MODELS.PRIMARY;

  try {
    return await client.chat.completions.create({
      model,
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 2048,
      stream: false,
    });
  } catch (error) {
    // If primary model fails, try fallbacks
    if (model === MODELS.PRIMARY) {
      console.warn('Primary model failed, trying fallback...');
      return chatCompletion(messages, { ...options, model: MODELS.FALLBACK_1 });
    }
    if (model === MODELS.FALLBACK_1) {
      console.warn('Fallback 1 failed, trying fallback 2...');
      return chatCompletion(messages, { ...options, model: MODELS.FALLBACK_2 });
    }
    throw error;
  }
}

/**
 * Streaming chat completion
 */
export async function streamChatCompletion(
  messages: OpenAI.Chat.ChatCompletionMessageParam[],
  options?: {
    model?: ModelId;
    temperature?: number;
    maxTokens?: number;
  }
): Promise<AsyncIterable<OpenAI.Chat.ChatCompletionChunk>> {
  const client = getOpenRouterClient();
  const model = options?.model ?? MODELS.PRIMARY;

  return client.chat.completions.create({
    model,
    messages,
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens ?? 2048,
    stream: true,
  });
}
