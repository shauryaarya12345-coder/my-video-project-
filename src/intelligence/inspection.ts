import type { EditDecisionPlan } from "./types/plan";

const formatTimestamp = (ms: number): string => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};

/**
 * Phase 23 — Edit Explanation / Inspection Mode: renders an EditDecisionPlan
 * as the human-readable per-scene breakdown from the spec (timestamps,
 * intent, transition, camera moves, b-roll, graphics, effects), followed by
 * the caption/music decisions and the full reasoning log. Pure formatting —
 * no new decisions are made here.
 */
export const explainEditDecisionPlan = (plan: EditDecisionPlan): string => {
  const lines: string[] = [];
  lines.push(`# ${plan.projectIntent}`);
  lines.push(
    `Style: ${plan.style.preset} · Aspect: ${plan.aspect} · ${plan.scenes.length} scene(s)`,
  );
  lines.push("");

  plan.scenes.forEach((scene, index) => {
    lines.push(
      `${formatTimestamp(scene.startMs)}–${formatTimestamp(scene.endMs)}`,
    );
    const dominant = scene.segments[0];
    lines.push(
      dominant ? dominant.intent.value : (scene.name ?? `Scene ${index + 1}`),
    );

    if (index > 0) {
      const transition = plan.transitions.find(
        (t) => t.atSceneBoundaryIndex === index - 1,
      );
      if (transition) {
        lines.push(
          `→ ${transition.transition ? `${transition.transition.name} transition` : "hard cut"} (${transition.reason})`,
        );
      }
    }

    for (const move of scene.cameraMoves)
      lines.push(`→ ${move.scalePercent}% punch-in (${move.reason})`);
    for (const broll of scene.broll) {
      lines.push(
        `→ b-roll: ${broll.subject}${broll.matchedAssetPath ? "" : " [PLACEHOLDER — no asset found]"}`,
      );
    }
    for (const graphic of scene.graphics)
      lines.push(`→ graphic: ${graphic.kind} (${graphic.reason})`);

    const sceneEffects = plan.effects.filter((e) => e.sceneId === scene.id);
    for (const effect of sceneEffects)
      lines.push(`→ effect: ${effect.effect.name} (${effect.reason})`);

    lines.push("");
  });

  lines.push(
    `Captions: ${plan.captions.style.preset} / ${plan.captions.style.mode} (${plan.captions.reason})`,
  );
  if (plan.music)
    lines.push(
      `Music: ${plan.music.bpm ? `${plan.music.bpm} BPM` : "no beat grid"} (${plan.music.reason})`,
    );
  lines.push("");
  lines.push("Reasoning log:");
  for (const entry of plan.reasoning) lines.push(`- ${entry}`);

  return lines.join("\n");
};
