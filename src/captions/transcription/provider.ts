import type { CaptionTrack } from "../../types";

export interface TranscriptionRequest {
  /** Local path or URL to the audio/video file to transcribe. */
  mediaPath: string;
  languageHint?: "en" | "hi" | "auto";
}

/**
 * Clean seam between the caption *rendering* system (which only needs
 * word-level timestamps, see CaptionTrack) and a real speech-to-text
 * provider. Implement this interface against whichever transcription API
 * you have access to — the renderer doesn't care which one produced the data.
 */
export interface TranscriptionProvider {
  name: string;
  transcribe(request: TranscriptionRequest): Promise<CaptionTrack>;
}
