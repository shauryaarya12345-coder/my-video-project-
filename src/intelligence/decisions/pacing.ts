import type { Pacing } from "../types/style";

export interface PacingTargets {
  minShotSeconds: number;
  maxShotSeconds: number;
  cutsPerMinuteTarget: number;
}

/** Phase 6 pacing reference — different content gets different rhythm, not one universal cut rate. */
export const PACING_TARGETS: Record<Pacing, PacingTargets> = {
  slow: { minShotSeconds: 6, maxShotSeconds: 20, cutsPerMinuteTarget: 4 },
  moderate: { minShotSeconds: 3, maxShotSeconds: 10, cutsPerMinuteTarget: 8 },
  fast: { minShotSeconds: 1.5, maxShotSeconds: 5, cutsPerMinuteTarget: 16 },
  veryFast: { minShotSeconds: 0.8, maxShotSeconds: 3, cutsPerMinuteTarget: 28 },
};

/** How many cuts a scene of this length "should" have at this pacing, for QA/retention comparisons. */
export const expectedCutCount = (
  sceneDurationMs: number,
  pacing: Pacing,
): number =>
  Math.max(
    0,
    Math.round(
      (sceneDurationMs / 60000) * PACING_TARGETS[pacing].cutsPerMinuteTarget,
    ),
  );
