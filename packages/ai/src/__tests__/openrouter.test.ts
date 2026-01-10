import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock the OpenAI module
vi.mock('openai', () => {
  return {
    default: vi.fn().mockImplementation((config) => ({
      config,
      chat: {
        completions: {
          create: vi.fn().mockResolvedValue({
            id: 'test-id',
            object: 'chat.completion',
            created: Date.now(),
            model: 'test-model',
            choices: [
              {
                index: 0,
                message: {
                  role: 'assistant',
                  content: 'Test response',
                },
                finish_reason: 'stop',
              },
            ],
            usage: {
              prompt_tokens: 10,
              completion_tokens: 5,
              total_tokens: 15,
            },
          }),
        },
      },
    })),
  };
});

import {
  MODELS,
  getOpenRouterClient,
  createOpenRouterClient,
  resetOpenRouterClient,
  type ModelId,
} from '../openrouter';

describe('OpenRouter AI Module', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    resetOpenRouterClient();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.clearAllMocks();
  });

  describe('MODELS', () => {
    it('should have PRIMARY model defined', () => {
      expect(MODELS.PRIMARY).toBeDefined();
      expect(typeof MODELS.PRIMARY).toBe('string');
    });

    it('should have FALLBACK_1 model defined', () => {
      expect(MODELS.FALLBACK_1).toBeDefined();
      expect(typeof MODELS.FALLBACK_1).toBe('string');
    });

    it('should have FALLBACK_2 model defined', () => {
      expect(MODELS.FALLBACK_2).toBeDefined();
      expect(typeof MODELS.FALLBACK_2).toBe('string');
    });

    it('should have FAST model defined', () => {
      expect(MODELS.FAST).toBeDefined();
      expect(typeof MODELS.FAST).toBe('string');
    });

    it('should use valid OpenRouter model paths', () => {
      Object.values(MODELS).forEach((model) => {
        // OpenRouter models follow provider/model format
        expect(model).toMatch(/^[a-z0-9-]+\/[a-z0-9-._]+$/i);
      });
    });
  });

  describe('ModelId type', () => {
    it('should accept valid model IDs', () => {
      const modelId: ModelId = MODELS.PRIMARY;
      expect(modelId).toBe(MODELS.PRIMARY);
    });

    it('should allow all defined models', () => {
      const models: ModelId[] = [
        MODELS.PRIMARY,
        MODELS.FALLBACK_1,
        MODELS.FALLBACK_2,
        MODELS.FAST,
      ];

      expect(models).toHaveLength(4);
    });
  });

  describe('getOpenRouterClient', () => {
    it('should throw error when OPENROUTER_API_KEY is missing', () => {
      delete process.env.OPENROUTER_API_KEY;

      expect(() => getOpenRouterClient()).toThrow('Missing OPENROUTER_API_KEY');
    });

    it('should return client when API key is present', () => {
      process.env.OPENROUTER_API_KEY = 'test-api-key';

      const client = getOpenRouterClient();

      expect(client).toBeDefined();
      expect(client.config.apiKey).toBe('test-api-key');
    });

    it('should return same client on multiple calls (singleton)', () => {
      process.env.OPENROUTER_API_KEY = 'test-api-key';

      const client1 = getOpenRouterClient();
      const client2 = getOpenRouterClient();

      expect(client1).toBe(client2);
    });

    it('should configure correct baseURL', () => {
      process.env.OPENROUTER_API_KEY = 'test-api-key';

      const client = getOpenRouterClient();

      expect(client.config.baseURL).toBe('https://openrouter.ai/api/v1');
    });

    it('should include required headers', () => {
      process.env.OPENROUTER_API_KEY = 'test-api-key';

      const client = getOpenRouterClient();

      expect(client.config.defaultHeaders).toMatchObject({
        'HTTP-Referer': 'https://fern.app',
        'X-Title': 'Fern',
      });
    });
  });

  describe('createOpenRouterClient', () => {
    it('should create client with provided API key', () => {
      const client = createOpenRouterClient('custom-api-key');

      expect(client).toBeDefined();
      expect(client.config.apiKey).toBe('custom-api-key');
    });

    it('should use OpenRouter baseURL', () => {
      const client = createOpenRouterClient('test-key');

      expect(client.config.baseURL).toBe('https://openrouter.ai/api/v1');
    });

    it('should include Fern headers', () => {
      const client = createOpenRouterClient('test-key');

      expect(client.config.defaultHeaders).toMatchObject({
        'HTTP-Referer': 'https://fern.app',
        'X-Title': 'Fern',
      });
    });

    it('should allow custom options', () => {
      const client = createOpenRouterClient('test-key', {
        timeout: 5000,
      });

      expect(client.config.timeout).toBe(5000);
    });
  });

  describe('resetOpenRouterClient', () => {
    it('should reset the singleton client', () => {
      process.env.OPENROUTER_API_KEY = 'test-api-key';

      const client1 = getOpenRouterClient();
      resetOpenRouterClient();
      const client2 = getOpenRouterClient();

      expect(client1).not.toBe(client2);
    });
  });

  describe('Error Handling', () => {
    it('should provide helpful error message for missing API key', () => {
      delete process.env.OPENROUTER_API_KEY;

      try {
        getOpenRouterClient();
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect((error as Error).message).toContain('OPENROUTER_API_KEY');
      }
    });
  });

  describe('Configuration', () => {
    it('should use environment variable for API key', () => {
      const testKey = 'env-test-api-key-12345';
      process.env.OPENROUTER_API_KEY = testKey;

      const client = getOpenRouterClient();

      expect(client.config.apiKey).toBe(testKey);
    });
  });
});
