import type { BlendMode } from "./common";
import type { CaptionStyle } from "./captions";
import type {
  TextAnimationConfig,
  TextPresetName,
  TypographyStyle,
} from "./text";

export type ObjectFit = "cover" | "contain" | "fill" | "none";

export interface TextContent {
  type: "text";
  text: string;
  preset?: TextPresetName;
  style?: Partial<TypographyStyle>;
  animation?: TextAnimationConfig;
  widthPct?: number;
}

export interface ImageContent {
  type: "image";
  src: string;
  fit?: ObjectFit;
  borderRadiusPx?: number;
}

export interface VideoContent {
  type: "video";
  src: string;
  fit?: ObjectFit;
  volume?: number;
  startFromSeconds?: number;
  playbackRate?: number;
  muted?: boolean;
  borderRadiusPx?: number;
}

export type ShapeKind =
  | "rect"
  | "circle"
  | "ellipse"
  | "triangle"
  | "star"
  | "line"
  | "polygon";

export interface ShapeContent {
  type: "shape";
  shape: ShapeKind;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  widthPx?: number;
  heightPx?: number;
  cornerRadius?: number;
  points?: number; // for star/polygon
}

export interface SvgContent {
  type: "svg";
  /** Raw SVG path `d` attribute, drawn with @remotion/paths animated-draw support. */
  path?: string;
  /** Or point to a static SVG asset. */
  src?: string;
  viewBox?: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  /** Animate the path being drawn on (0-1 progress driven by the layer's entrance). */
  animateDraw?: boolean;
}

export interface GradientBackgroundContent {
  type: "gradientBackground";
  colors: string[];
  angleDeg?: number;
  kind?: "linear" | "radial";
  animate?: boolean;
}

export interface SolidBackgroundContent {
  type: "solidBackground";
  color: string;
}

export interface CaptionsContent {
  type: "captions";
  captionTrackId: string;
  style: CaptionStyle;
}

export interface GroupContent {
  type: "group";
  children: import("./layer").Layer[];
}

export type ElementContent =
  | TextContent
  | ImageContent
  | VideoContent
  | ShapeContent
  | SvgContent
  | GradientBackgroundContent
  | SolidBackgroundContent
  | CaptionsContent
  | GroupContent;

export interface MaskConfig {
  kind: "circle" | "rect" | "rounded-rect" | "svg-path";
  path?: string;
  borderRadiusPx?: number;
  /** 0-1 reveal progress; when omitted, the mask is static/fully open. */
  revealProgress?: number;
  direction?: "left" | "right" | "up" | "down" | "center-out";
}

export interface LayerBlend {
  blendMode?: BlendMode;
}
