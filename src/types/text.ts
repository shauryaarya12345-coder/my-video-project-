import type { Easing } from "./common";

export type TextPresetName =
  | "cinematic"
  | "minimal"
  | "modern"
  | "social"
  | "youtube"
  | "documentary"
  | "musicVideo"
  | "podcast"
  | "news"
  | "highEnergy"
  | "luxury"
  | "horror";

export interface TypographyStyle {
  fontFamily?: string;
  fontWeight?: number | string;
  fontSizePx?: number;
  letterSpacingPx?: number;
  lineHeight?: number;
  textAlign?: "left" | "center" | "right";
  color?: string;
  /** CSS gradient (e.g. "linear-gradient(90deg,#fff,#f0a)") applied via background-clip. */
  gradient?: string;
  strokeColor?: string;
  strokeWidthPx?: number;
  shadow?: string; // CSS text-shadow value
  glowColor?: string;
  glowIntensityPx?: number;
  uppercase?: boolean;
  italic?: boolean;
  backgroundBox?: {
    color: string;
    paddingPx?: number;
    borderRadiusPx?: number;
  };
}

export type TextRevealUnit = "char" | "word" | "line" | "none";

export type TextRevealStyle =
  | "fadeUp"
  | "fadeIn"
  | "slideUp"
  | "slideIn"
  | "popIn"
  | "blurIn"
  | "typewriter"
  | "wave"
  | "kineticPop";

export interface TextAnimationConfig {
  unit: TextRevealUnit;
  style: TextRevealStyle;
  /** Frames each unit takes to animate in. */
  unitDurationInFrames?: number;
  /** Frames of stagger between consecutive units. */
  staggerFrames?: number;
  delayFrames?: number;
  easing?: Easing;
  /** Animate the units back out at the end of the layer's duration. */
  exit?: boolean;
  exitDurationInFrames?: number;
}
