export type AudioRole = "music" | "voiceover" | "sfx";

export interface AudioClipConfig {
  id: string;
  src: string;
  role: AudioRole;
  /** Frame the clip starts on, relative to the project (music/voiceover) or scene (sfx). */
  startFrame?: number;
  durationInFrames?: number;
  volume?: number; // 0-1 base volume before envelope
  fadeInFrames?: number;
  fadeOutFrames?: number;
  /** When true, background music ducks under this clip while it plays (typical for voiceover). */
  duckOthers?: boolean;
  /** How much to duck other tracks by, 0-1 (0.6 = drop to 40% volume). */
  duckAmount?: number;
  loop?: boolean;
  startFromSeconds?: number;
}
