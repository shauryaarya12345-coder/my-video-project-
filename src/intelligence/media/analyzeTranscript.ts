import type { CaptionTrack } from "../../types";
import type { TranscriptAnalysis } from "../types/transcriptAnalysis";
import { detectFillerWords } from "./fillerWords";
import { DEFAULT_PAUSE_THRESHOLDS, detectPauses } from "./pauseDetection";
import type { PauseThresholdsMs } from "./pauseDetection";
import { detectRepeatedPhrases } from "./repeatedPhrases";

/**
 * Builds a full TranscriptAnalysis from a real CaptionTrack (word-level
 * timestamps). Pure, deterministic post-processing — everything here is
 * math over data that already exists, not a model.
 */
export const analyzeTranscript = (
  track: CaptionTrack,
  pauseThresholds: PauseThresholdsMs = DEFAULT_PAUSE_THRESHOLDS,
): TranscriptAnalysis => {
  const flatWords = track.segments.flatMap((segment) => segment.words);
  const pauses = detectPauses(flatWords, pauseThresholds);
  const fillerWords = detectFillerWords(flatWords);
  const repeatedPhrases = detectRepeatedPhrases(flatWords);

  const totalSpeechMs = flatWords.reduce(
    (sum, w) => sum + (w.endMs - w.startMs),
    0,
  );
  const totalDurationMs =
    flatWords.length > 0
      ? flatWords[flatWords.length - 1].endMs - flatWords[0].startMs
      : 0;

  return {
    track,
    flatWords,
    pauses,
    fillerWords,
    repeatedPhrases,
    totalSpeechMs,
    totalDurationMs,
    speechDensity:
      totalDurationMs > 0 ? Math.min(1, totalSpeechMs / totalDurationMs) : 0,
  };
};
