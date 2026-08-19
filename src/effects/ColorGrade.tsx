import type { CSSProperties, PropsWithChildren } from "react";
import { AbsoluteFill } from "remotion";
import type { ColorGradeEffectConfig } from "../types";

/** Brightness/contrast/saturation/hue/exposure/temperature grading via CSS filter — composable and cheap. */
export const ColorGrade: React.FC<
  PropsWithChildren<{ config: ColorGradeEffectConfig }>
> = ({ config, children }) => {
  const {
    brightness = 1,
    contrast = 1,
    saturation = 1,
    hueRotateDeg = 0,
    exposure = 0,
    temperature = 0,
  } = config;

  // Exposure approximated as extra brightness; temperature as a warm/cool hue nudge + saturation lift.
  const effectiveBrightness = brightness * (1 + exposure * 0.6);
  const effectiveHue = hueRotateDeg + temperature * -12;
  const effectiveSaturation = saturation * (1 + Math.abs(temperature) * 0.15);

  const style: CSSProperties = {
    filter: `brightness(${effectiveBrightness}) contrast(${contrast}) saturate(${effectiveSaturation}) hue-rotate(${effectiveHue}deg)`,
  };

  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};
