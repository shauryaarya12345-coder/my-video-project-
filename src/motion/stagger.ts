/** Frame offset for the Nth item in a staggered animation sequence. */
export const staggerDelay = (
  index: number,
  staggerFrames: number,
  baseDelayFrames = 0,
): number => baseDelayFrames + index * staggerFrames;

/**
 * Distributes N items across a total duration so the whole group finishes
 * animating within `totalFrames`, useful when you want a fixed-length intro
 * regardless of how many items (words/chars) exist.
 */
export const staggerWithinBudget = (
  count: number,
  unitDurationInFrames: number,
  totalBudgetFrames: number,
): number => {
  if (count <= 1) return 0;
  const maxStagger =
    Math.max(0, totalBudgetFrames - unitDurationInFrames) / (count - 1);
  return maxStagger;
};
