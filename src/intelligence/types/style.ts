import type { CaptionPresetName, TextPresetName } from "../../types";

export type EditingStylePreset =
  | "cinematic"
  | "documentary"
  | "podcast"
  | "educational"
  | "youtube"
  | "instagramReel"
  | "tiktok"
  | "commercial"
  | "musicVideo"
  | "motivational"
  | "corporate"
  | "minimalist"
  | "highEnergySocial";

export type Pacing = "slow" | "moderate" | "fast" | "veryFast";
export type TransitionFrequency = "minimal" | "occasional" | "frequent";
export type CameraMovementIntensity =
  | "none"
  | "subtle"
  | "moderate"
  | "aggressive";

/**
 * Project-level editing style — the same footage/transcript produces a
 * different edit depending on which of these is selected. See
 * src/intelligence/style/editorialStyles.ts for the 13 named presets.
 */
export interface EditorialStyle {
  preset: EditingStylePreset;
  pacing: Pacing;
  transitionFrequency: TransitionFrequency;
  effectIntensity: number;
  captionStyle: CaptionPresetName;
  typographyStyle: TextPresetName;
  cameraMovement: CameraMovementIntensity;
  brollDensity: number;
  graphicsDensity: number;
  musicIntensity: number;
  visualEnergy: number;
}
