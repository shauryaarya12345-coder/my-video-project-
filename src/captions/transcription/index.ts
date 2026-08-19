export type { TranscriptionProvider, TranscriptionRequest } from "./provider";
export { openAiWhisperProvider } from "./openaiWhisperProvider";
export { localWhisperCppProvider } from "./localWhisperCppProvider";

import { localWhisperCppProvider } from "./localWhisperCppProvider";
import { openAiWhisperProvider } from "./openaiWhisperProvider";
import type { TranscriptionProvider } from "./provider";

export type TranscriptionProviderName = "openai" | "whisper-cpp";

/** Selects a provider by name (or `TRANSCRIPTION_PROVIDER` env var, defaulting to OpenAI's API). */
export const getTranscriptionProvider = (
  name: TranscriptionProviderName = (process.env
    .TRANSCRIPTION_PROVIDER as TranscriptionProviderName) || "openai",
): TranscriptionProvider => {
  switch (name) {
    case "openai":
      return openAiWhisperProvider;
    case "whisper-cpp":
      return localWhisperCppProvider;
    default:
      throw new Error(`Unknown transcription provider: ${name}`);
  }
};
