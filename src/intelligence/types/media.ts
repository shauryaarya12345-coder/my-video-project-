/**
 * Structured metadata about a source media file — the output of Phase 1
 * (Media Analysis) in the intelligence pipeline. Kept as data (not just
 * logs) so every later stage can reason over it.
 */

export interface MediaDimensions {
  width: number;
  height: number;
}

export interface VideoTrackInfo {
  trackId: number;
  codec: string;
  width: number;
  height: number;
  fps: number | null;
  rotation: number;
}

export interface AudioTrackInfo {
  trackId: number;
  codec: string;
  sampleRate: number;
  numberOfChannels: number;
}

export type ShotType = "close-up" | "medium" | "wide" | "unknown";

export interface ShotInfo {
  startSeconds: number;
  endSeconds: number;
  /**
   * Shot type / motion intensity require a pixel-level computer-vision pass
   * (frame sampling + a classifier or optical-flow estimator). That is not
   * wired up in this repo — see the doc comment on `analyzeMedia` for the
   * exact seam. Leave undefined rather than guessing; only a real CV
   * pipeline should populate these.
   */
  shotType?: ShotType;
  motionIntensity?: number;
  confidence: number;
  source: "detected" | "manual";
}

export interface MediaAnalysis {
  src: string;
  durationInSeconds: number;
  fps: number | null;
  dimensions: MediaDimensions | null;
  aspectRatio: number | null;
  container: string;
  videoTracks: VideoTrackInfo[];
  audioTracks: AudioTrackInfo[];
  hasAudio: boolean;
  hasVideo: boolean;
  analyzedAt: string;
  /** Only present when a real shot-detection pass has been run — never fabricated. */
  shots?: ShotInfo[];
}
