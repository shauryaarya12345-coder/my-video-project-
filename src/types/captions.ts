/**
 * Caption data model. Designed to be produced either by hand or by a real
 * transcription provider (see src/captions/transcription) — word-level
 * timestamps are the source of truth, sentence segments are derived from them.
 */

export type CaptionLanguageTag = "en" | "hi" | "hi-Latn" | "mixed";

export interface CaptionWord {
  /** The word exactly as spoken/written — Devanagari, Latin, or a Hinglish mix. */
  text: string;
  startMs: number;
  endMs: number;
  /** Best-effort language tag for this token; "hi-Latn" = romanized Hindi (Hinglish). */
  lang?: CaptionLanguageTag;
  /** Mark a word for stronger caption styling (emphasis/highlight presets). */
  emphasis?: boolean;
  confidence?: number;
}

export interface CaptionSegment {
  id: string;
  startMs: number;
  endMs: number;
  words: CaptionWord[];
}

export interface CaptionTrack {
  id: string;
  /** Frames-per-second the ms timestamps should be aligned to when rendering. */
  fps: number;
  segments: CaptionSegment[];
  source?: "manual" | "transcription-api" | "sample";
}

export type CaptionPresetName =
  | "modernYoutube"
  | "instagramReels"
  | "cinematic"
  | "podcast"
  | "highEnergyCreator"
  | "minimal"
  | "kineticTypography";

export type CaptionMode = "sentence" | "word-by-word" | "karaoke";

export interface CaptionStyle {
  preset: CaptionPresetName;
  mode: CaptionMode;
  fontFamily?: string;
  fontSizePx?: number;
  color?: string;
  highlightColor?: string;
  activeWordBackground?: string;
  uppercase?: boolean;
  position?: "top" | "center" | "bottom";
  /** Percentage of composition width kept clear on each side. */
  safeMarginPct?: number;
  maxCharsPerLine?: number;
  maxLines?: number;
  backgroundBox?: boolean;
  borderRadiusPx?: number;
  entrance?: "fadeUp" | "popIn" | "slideIn" | "none";
}
