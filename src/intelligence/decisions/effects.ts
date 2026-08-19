import { EFFECT_PRESETS } from "../../presets/effectPresets";
import { MAX_STACKED_EFFECTS_PER_LAYER } from "../rules";
import type { EffectDecision, SceneEditPlan } from "../types/plan";
import type { EditingStylePreset, EditorialStyle } from "../types/style";

/** Only styles with an obvious "look" get a default effect stack — rule "not-every-feature". */
const STYLE_EFFECT_PRESET: Partial<
  Record<EditingStylePreset, keyof typeof EFFECT_PRESETS>
> = {
  cinematic: "cinematicLook",
  documentary: "cleanModern",
  corporate: "cleanModern",
  tiktok: "highEnergyGlitch",
  highEnergySocial: "highEnergyGlitch",
  musicVideo: "dreamyGlow",
};

/**
 * Phase 13 — effect intelligence. Applies at most one compatible preset per
 * scene (never an arbitrary combination), scaled by the style's
 * effectIntensity, and capped at MAX_STACKED_EFFECTS_PER_LAYER to prevent
 * visual chaos. Styles without a listed preset (e.g. "minimalist",
 * "podcast") intentionally get none.
 */
export const generateEffectDecisions = (
  scene: SceneEditPlan,
  style: EditorialStyle,
): EffectDecision[] => {
  const presetName = STYLE_EFFECT_PRESET[style.preset];
  if (!presetName || style.effectIntensity < 0.1) return [];

  const preset = EFFECT_PRESETS[presetName].slice(
    0,
    MAX_STACKED_EFFECTS_PER_LAYER,
  );

  return preset.map((effect) => ({
    sceneId: scene.id,
    effect: {
      ...effect,
      intensity:
        ("intensity" in effect && effect.intensity !== undefined
          ? effect.intensity
          : 0.5) * style.effectIntensity,
    },
    reason: `"${presetName}" effect stack matches the "${style.preset}" creative direction (effectIntensity ${style.effectIntensity}).`,
    confidence: 0.6,
    priority: style.effectIntensity,
  }));
};
