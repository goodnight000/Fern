/**
 * Voice transcription using Groq's Whisper API
 * Extremely low cost: ~$0.001/minute
 * https://console.groq.com/docs/speech-text
 */

export interface TranscriptionResult {
  text: string;
  duration?: number;
  language?: string;
}

export interface TranscriptionOptions {
  language?: string; // ISO 639-1 code (e.g., 'en', 'es')
  prompt?: string; // Optional context to improve accuracy
}

interface GroqTranscriptionResponse {
  text: string;
  duration?: number;
  language?: string;
}

/**
 * Transcribe audio using Groq's Whisper API
 * Supports: mp3, mp4, mpeg, mpga, m4a, wav, webm
 */
export async function transcribeAudio(
  audioFile: File | Blob,
  options: TranscriptionOptions = {}
): Promise<TranscriptionResult> {
  const apiKey = process.env['GROQ_API_KEY'];

  if (!apiKey) {
    throw new Error('Missing GROQ_API_KEY environment variable');
  }

  const formData = new FormData();
  formData.append('file', audioFile);
  formData.append('model', 'whisper-large-v3-turbo'); // Fast and accurate
  formData.append('response_format', 'json');

  if (options.language) {
    formData.append('language', options.language);
  }

  if (options.prompt) {
    formData.append('prompt', options.prompt);
  }

  const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Transcription failed: ${error}`);
  }

  const result = (await response.json()) as GroqTranscriptionResponse;

  return {
    text: result.text,
    ...(result.duration !== undefined && { duration: result.duration }),
    ...(result.language !== undefined && { language: result.language }),
  };
}

/**
 * Transcribe audio from a URL
 */
export async function transcribeAudioFromUrl(
  audioUrl: string,
  options: TranscriptionOptions = {}
): Promise<TranscriptionResult> {
  // Fetch the audio file
  const response = await fetch(audioUrl);
  if (!response.ok) {
    throw new Error(`Failed to fetch audio from URL: ${audioUrl}`);
  }

  const blob = await response.blob();
  return transcribeAudio(blob, options);
}

/**
 * Available Whisper models on Groq
 */
export const WHISPER_MODELS = {
  // Best balance of speed and accuracy (recommended)
  TURBO: 'whisper-large-v3-turbo',
  // Highest accuracy, slower
  LARGE: 'whisper-large-v3',
} as const;
