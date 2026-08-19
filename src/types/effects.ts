/** Configuration for the reusable video-effects stack (see src/effects). */
export type EffectName =
  | "blur"
  | "sharpen"
  | "colorGrade"
  | "vignette"
  | "filmGrain"
  | "glitch"
  | "rgbSplit"
  | "lightLeak"
  | "filmBurn"
  | "scanlines"
  | "vhs"
  | "cameraShake"
  | "zoomPulse"
  | "lensBlur";

export interface EffectConfigBase {
  name: EffectName;
  /** 0-1 overall strength, meaning depends on the effect. */
  intensity?: number;
  /** Restrict the effect to a frame range relative to the layer's local timeline. */
  startFrame?: number;
  endFrame?: number;
}

export interface BlurEffectConfig extends EffectConfigBase {
  name: "blur";
  pixels?: number;
  direction?: "left" | "right" | "up" | "down" | "radial" | "none";
}

export interface SharpenEffectConfig extends EffectConfigBase {
  name: "sharpen";
  amount?: number;
}

export interface ColorGradeEffectConfig extends EffectConfigBase {
  name: "colorGrade";
  brightness?: number; // 1 = neutral
  contrast?: number; // 1 = neutral
  saturation?: number; // 1 = neutral
  hueRotateDeg?: number;
  exposure?: number; // -1..1
  temperature?: number; // -1 (cool) .. 1 (warm)
}

export interface VignetteEffectConfig extends EffectConfigBase {
  name: "vignette";
  color?: string;
  spread?: number; // 0-1, how far the vignette reaches into frame
}

export interface FilmGrainEffectConfig extends EffectConfigBase {
  name: "filmGrain";
  size?: number;
  monochrome?: boolean;
}

export interface GlitchEffectConfig extends EffectConfigBase {
  name: "glitch";
  sliceCount?: number;
  frequency?: number; // how often glitch bursts occur, 0-1
}

export interface RgbSplitEffectConfig extends EffectConfigBase {
  name: "rgbSplit";
  offsetPx?: number;
  angleDeg?: number;
}

export interface LightLeakEffectConfig extends EffectConfigBase {
  name: "lightLeak";
  color?: string;
  position?:
    | "top-left"
    | "top-right"
    | "bottom-left"
    | "bottom-right"
    | "center";
}

export interface FilmBurnEffectConfig extends EffectConfigBase {
  name: "filmBurn";
  seed?: number;
}

export interface ScanlinesEffectConfig extends EffectConfigBase {
  name: "scanlines";
  lineHeight?: number;
  opacity?: number;
}

export interface VhsEffectConfig extends EffectConfigBase {
  name: "vhs";
}

export interface CameraShakeEffectConfig extends EffectConfigBase {
  name: "cameraShake";
  amplitudePx?: number;
  speed?: number;
  rotation?: boolean;
}

export interface ZoomPulseEffectConfig extends EffectConfigBase {
  name: "zoomPulse";
  amount?: number;
  speed?: number;
}

export interface LensBlurEffectConfig extends EffectConfigBase {
  name: "lensBlur";
  focusPct?: number; // 0-1 vertical focus band center
  strength?: number;
}

export type EffectConfig =
  | BlurEffectConfig
  | SharpenEffectConfig
  | ColorGradeEffectConfig
  | VignetteEffectConfig
  | FilmGrainEffectConfig
  | GlitchEffectConfig
  | RgbSplitEffectConfig
  | LightLeakEffectConfig
  | FilmBurnEffectConfig
  | ScanlinesEffectConfig
  | VhsEffectConfig
  | CameraShakeEffectConfig
  | ZoomPulseEffectConfig
  | LensBlurEffectConfig;
