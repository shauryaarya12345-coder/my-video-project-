import type { SpringConfig } from "remotion";
import type { SpringPreset } from "../types";

/** Named spring-physics presets, tuned for common motion-graphics feels. */
export const SPRING_PRESETS: Record<
  NonNullable<SpringPreset["preset"]>,
  Partial<SpringConfig>
> = {
  gentle: { mass: 1, damping: 20, stiffness: 90 },
  smooth: { mass: 1, damping: 26, stiffness: 120 },
  bouncy: { mass: 0.8, damping: 9, stiffness: 140 },
  stiff: { mass: 0.6, damping: 20, stiffness: 260 },
  wobbly: { mass: 1, damping: 6, stiffness: 120 },
  molasses: { mass: 2, damping: 30, stiffness: 60 },
};

export const resolveSpringConfig = (
  preset?: SpringPreset,
): Partial<SpringConfig> => {
  if (!preset) return SPRING_PRESETS.smooth;
  const base = SPRING_PRESETS[preset.preset ?? "smooth"];
  return {
    ...base,
    ...(preset.mass !== undefined ? { mass: preset.mass } : {}),
    ...(preset.damping !== undefined ? { damping: preset.damping } : {}),
    ...(preset.stiffness !== undefined ? { stiffness: preset.stiffness } : {}),
    ...(preset.overshootClamping !== undefined
      ? { overshootClamping: preset.overshootClamping }
      : {}),
  };
};

export const isSpring = (easing: unknown): easing is SpringPreset =>
  typeof easing === "object" &&
  easing !== null &&
  (easing as SpringPreset).kind === "spring";
