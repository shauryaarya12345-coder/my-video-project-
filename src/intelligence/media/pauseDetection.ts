import type { CaptionWord } from "../../types";
import type { PauseClass, PauseInfo } from "../types/transcriptAnalysis";

export interface PauseThresholdsMs {
  micro: number;
  natural: number;
  long: number;
}

/** Defaults chosen from common editing conventions — override per project if needed. */
export const DEFAULT_PAUSE_THRESHOLDS: PauseThresholdsMs = {
  micro: 250,
  natural: 700,
  long: 1500,
};

const classifyPause = (
  durationMs: number,
  thresholds: PauseThresholdsMs,
): PauseClass => {
  if (durationMs < thresholds.micro) return "micro";
  if (durationMs < thresholds.natural) return "natural";
  if (durationMs < thresholds.long) return "long";
  return "dead-air";
};

/**
 * Real, deterministic gap detection over actual word-level timestamps — no
 * audio waveform analysis needed, just arithmetic on the transcript we
 * already have. This is what feeds both "dead-air" cut candidates and the
 * pacing/retention engines.
 */
export const detectPauses = (
  flatWords: CaptionWord[],
  thresholds: PauseThresholdsMs = DEFAULT_PAUSE_THRESHOLDS,
): PauseInfo[] => {
  const pauses: PauseInfo[] = [];
  for (let i = 0; i < flatWords.length - 1; i += 1) {
    const current = flatWords[i];
    const next = flatWords[i + 1];
    const durationMs = next.startMs - current.endMs;
    if (durationMs <= 0) continue;
    pauses.push({
      startMs: current.endMs,
      endMs: next.startMs,
      durationMs,
      afterWordIndex: i,
      classification: classifyPause(durationMs, thresholds),
    });
  }
  return pauses;
};
