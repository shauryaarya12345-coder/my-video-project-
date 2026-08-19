import { PACING_TARGETS } from "../decisions/pacing";
import type { EditDecisionPlan } from "../types/plan";
import type { RetentionAnalysis } from "../types/retention";

/**
 * Phase 9 — retention analysis. Every number here is computed deterministically
 * from the plan itself (hook score from the semantic analysis, pacing from
 * actual cut/transition counts, dead air from the cuts list, visual
 * variation from how many scenes actually got a camera move/graphic/b-roll)
 * — nothing is guessed.
 */
export const computeRetentionAnalysis = (
  plan: EditDecisionPlan,
): RetentionAnalysis => {
  const allSegments = plan.scenes.flatMap((s) => s.segments);
  const hookScore = allSegments[0]?.hookScore ?? 0;

  const totalDurationMs =
    plan.scenes.length > 0
      ? plan.scenes[plan.scenes.length - 1].endMs - plan.scenes[0].startMs
      : 0;

  const removedCuts = plan.cuts.filter((c) => c.type === "remove");
  const deadAirMs = removedCuts.reduce(
    (sum, c) => sum + (c.endMs - c.startMs),
    0,
  );
  const deadAirScore =
    totalDurationMs > 0 ? Math.max(0, 1 - deadAirMs / totalDurationMs) : 1;

  const target = PACING_TARGETS[plan.style.pacing];
  const realTransitionCount = plan.transitions.filter(
    (t) => t.transition !== null,
  ).length;
  const actualCutsPerMinute =
    totalDurationMs > 0
      ? (removedCuts.length + realTransitionCount) / (totalDurationMs / 60000)
      : 0;
  const pacingScore =
    target.cutsPerMinuteTarget > 0
      ? Math.max(
          0,
          1 -
            Math.abs(actualCutsPerMinute - target.cutsPerMinuteTarget) /
              target.cutsPerMinuteTarget,
        )
      : 0.5;

  const scenesWithVisualEvent = plan.scenes.filter(
    (s) =>
      s.cameraMoves.length > 0 || s.broll.length > 0 || s.graphics.length > 0,
  ).length;
  const visualVariationScore =
    plan.scenes.length > 0 ? scenesWithVisualEvent / plan.scenes.length : 0;

  const informationDensity =
    allSegments.length > 0
      ? allSegments.reduce((sum, s) => sum + s.informationDensity, 0) /
        allSegments.length
      : 0;

  const overallScore =
    hookScore * 0.3 +
    pacingScore * 0.2 +
    visualVariationScore * 0.2 +
    deadAirScore * 0.2 +
    informationDensity * 0.1;

  const recommendations: string[] = [];
  if (hookScore < 0.4) {
    recommendations.push(
      "Weak hook — the opening doesn't read as attention-grabbing. Consider leading with the strongest statement instead.",
    );
  }
  if (deadAirScore < 0.7) {
    recommendations.push(
      "Significant dead air remains — review `cuts` for pauses that could be tightened further.",
    );
  }
  if (visualVariationScore < 0.4) {
    recommendations.push(
      "Long stretches with no camera move, graphic, or b-roll — consider adding visual variation to avoid monotony.",
    );
  }
  if (pacingScore < 0.5) {
    recommendations.push(
      `Actual cut rate (${actualCutsPerMinute.toFixed(1)}/min) is far from the "${plan.style.pacing}" target (${target.cutsPerMinuteTarget}/min).`,
    );
  }

  return {
    hookScore,
    pacingScore,
    visualVariationScore,
    deadAirScore,
    informationDensity,
    overallScore,
    recommendations,
  };
};
