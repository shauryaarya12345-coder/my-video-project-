import type { MusicDecision } from "../types/plan";

export interface ManualBeatGridInput {
  bpm: number;
  offsetMs?: number;
  alignCutsToBeat?: boolean;
}

/**
 * Phase 15 — music/beat intelligence. There is no audio-DSP/BPM-detection
 * pipeline wired into this sandbox (real onset/tempo detection needs decoded
 * PCM audio and a proper DSP library or service — out of scope here). This
 * function only ever does deterministic math on a BPM YOU supply (from the
 * track's known tempo, a DAW, or an external BPM-detection tool) — it never
 * estimates or invents a tempo.
 */
export const buildMusicDecision = (
  input: ManualBeatGridInput | undefined,
): MusicDecision | undefined => {
  if (!input) return undefined;
  return {
    bpm: input.bpm,
    beatOffsetMs: input.offsetMs ?? 0,
    alignCutsToBeat: input.alignCutsToBeat ?? false,
    reason: `Beat grid built from a supplied BPM (${input.bpm}) — automatic tempo detection is not implemented; see this module's doc comment.`,
    confidence: 1,
    priority: 0.3,
  };
};

/** Snaps a millisecond timestamp to the nearest beat of a known BPM/offset grid. */
export const msToNearestBeat = (
  ms: number,
  bpm: number,
  offsetMs = 0,
): number => {
  const beatLengthMs = 60000 / bpm;
  const beatsSinceOffset = Math.round((ms - offsetMs) / beatLengthMs);
  return offsetMs + beatsSinceOffset * beatLengthMs;
};
