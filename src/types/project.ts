import type { AudioClipConfig } from "./audio";
import type { CaptionTrack } from "./captions";
import type { Scene } from "./scene";
import type { TransitionConfig } from "./transitions";

export interface VideoProject {
  id: string;
  title: string;
  fps: number;
  width: number;
  height: number;
  scenes: Scene[];
  /** Transition between scene[i] and scene[i+1]; length should be scenes.length - 1. */
  sceneTransitions?: TransitionConfig[];
  /** Project-wide audio (background music, voiceover) layered under/over all scenes. */
  audioTracks?: AudioClipConfig[];
  captionTracks?: CaptionTrack[];
}

/** Total duration implied by scenes + transitions (transitions overlap, so they subtract). */
export const getProjectDurationInFrames = (project: VideoProject): number => {
  const sceneTotal = project.scenes.reduce(
    (sum, scene) => sum + scene.durationInFrames,
    0,
  );
  const transitionOverlap = (project.sceneTransitions ?? []).reduce(
    (sum, t) => sum + (t.durationInFrames ?? 20),
    0,
  );
  return Math.max(1, sceneTotal - transitionOverlap);
};
