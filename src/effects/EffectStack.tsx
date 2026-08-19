import type { PropsWithChildren, ReactNode } from "react";
import { useCurrentFrame } from "remotion";
import type { EffectConfig } from "../types";
import { Blur } from "./Blur";
import { CameraShake } from "./CameraShake";
import { ColorGrade } from "./ColorGrade";
import { FilmBurnOverlay, LightLeak } from "./LightLeak";
import { FilmGrain } from "./FilmGrain";
import { Glitch } from "./Glitch";
import { LensBlur } from "./LensBlur";
import { RgbSplit } from "./RgbSplit";
import { Scanlines } from "./Scanlines";
import { Sharpen } from "./Sharpen";
import { Vhs } from "./Vhs";
import { Vignette } from "./Vignette";
import { ZoomPulse } from "./ZoomPulse";

/** Renders a single effect config around `children`, or passes through if outside its frame range. */
const EffectFrame: React.FC<PropsWithChildren<{ config: EffectConfig }>> = ({
  config,
  children,
}) => {
  const frame = useCurrentFrame();
  if (config.startFrame !== undefined && frame < config.startFrame)
    return <>{children}</>;
  if (config.endFrame !== undefined && frame > config.endFrame)
    return <>{children}</>;

  switch (config.name) {
    case "blur":
      return <Blur config={config}>{children}</Blur>;
    case "sharpen":
      return <Sharpen config={config}>{children}</Sharpen>;
    case "colorGrade":
      return <ColorGrade config={config}>{children}</ColorGrade>;
    case "vignette":
      return <Vignette config={config}>{children}</Vignette>;
    case "filmGrain":
      return <FilmGrain config={config}>{children}</FilmGrain>;
    case "glitch":
      return <Glitch config={config}>{children}</Glitch>;
    case "rgbSplit":
      return <RgbSplit config={config}>{children}</RgbSplit>;
    case "lightLeak":
      return <LightLeak config={config}>{children}</LightLeak>;
    case "filmBurn":
      return <FilmBurnOverlay config={config}>{children}</FilmBurnOverlay>;
    case "scanlines":
      return <Scanlines config={config}>{children}</Scanlines>;
    case "vhs":
      return <Vhs config={config}>{children}</Vhs>;
    case "cameraShake":
      return <CameraShake config={config}>{children}</CameraShake>;
    case "zoomPulse":
      return <ZoomPulse config={config}>{children}</ZoomPulse>;
    case "lensBlur":
      return <LensBlur config={config}>{children}</LensBlur>;
    default:
      return <>{children}</>;
  }
};

/** Applies a list of effects in order (first = innermost, closest to the content). */
export const EffectStack: React.FC<
  PropsWithChildren<{ effects?: EffectConfig[] }>
> = ({ effects, children }) => {
  if (!effects || effects.length === 0) return <>{children}</>;

  return effects.reduceRight<ReactNode>(
    (acc, config) => <EffectFrame config={config}>{acc}</EffectFrame>,
    children,
  );
};
