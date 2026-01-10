/**
 * @fern/ai - AI utilities for Fern using OpenRouter
 */

// OpenRouter client
export {
  getOpenRouterClient,
  createOpenRouterClient,
  resetOpenRouterClient,
  chatCompletion,
  streamChatCompletion,
  MODELS,
  type ModelId,
} from './openrouter';

// Types
export type {
  IntentType,
  ParsedIntent,
  ExtractedEntities,
  SignalNoiseClassification,
  DopamineClassification,
  DailyPlanRecommendation,
  TaskRecommendation,
  FocusBlockRecommendation,
  AgentActionRequest,
  AgentActionResult,
  ConversationContext,
  TokenUsage,
} from './types';

// Prompts
export {
  SYSTEM_PROMPT,
  INTENT_CLASSIFICATION_PROMPT,
  SIGNAL_NOISE_PROMPT,
  DOPAMINE_TAG_PROMPT,
  DAILY_PLAN_PROMPT,
} from './prompts';

// Voice Transcription (Groq Whisper)
export {
  transcribeAudio,
  transcribeAudioFromUrl,
  WHISPER_MODELS,
  type TranscriptionResult,
  type TranscriptionOptions,
} from './transcription';
