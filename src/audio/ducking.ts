import type { AudioClipConfig } from "../types";

/**
 * Ducking-style behavior: returns how much a clip's volume should be
 * multiplied by at a given (project-level) frame, based on whether any
 * other clip marked `duckOthers` (typically a voiceover) is currently
 * playing over it (typically background music).
 */
export const computeDuckingMultiplier = (
  targetClip: AudioClipConfig,
  allClips: AudioClipConfig[],
  projectFrame: number,
): number => {
  const duckers = allClips.filter(
    (c) => c.id !== targetClip.id && c.duckOthers,
  );
  let multiplier = 1;
  for (const ducker of duckers) {
    const start = ducker.startFrame ?? 0;
    const duration = ducker.durationInFrames ?? Number.POSITIVE_INFINITY;
    if (projectFrame >= start && projectFrame < start + duration) {
      multiplier = Math.min(multiplier, 1 - (ducker.duckAmount ?? 0.6));
    }
  }
  return multiplier;
};
