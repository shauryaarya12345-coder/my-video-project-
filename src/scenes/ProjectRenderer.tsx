import type { ReactNode } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { TransitionSeries } from "@remotion/transitions";
import { AudioMixer } from "../audio/AudioMixer";
import {
  getTransitionPresentation,
  getTransitionTiming,
} from "../transitions/registry";
import type { VideoProject } from "../types";
import { SceneRenderer } from "./SceneRenderer";

/**
 * Top-level, fully data-driven renderer: strings scenes together through the
 * TransitionSeries using each configured TransitionConfig, and layers the
 * project's global audio (music/voiceover) underneath.
 */
export const ProjectRenderer: React.FC<{ project: VideoProject }> = ({
  project,
}) => {
  const { width, height } = useVideoConfig();
  const captionTracks = project.captionTracks ?? [];

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <TransitionSeries>
        {project.scenes.flatMap((scene, i): ReactNode[] => {
          const nodes: ReactNode[] = [
            <TransitionSeries.Sequence
              key={`scene-${scene.id}`}
              durationInFrames={scene.durationInFrames}
            >
              <SceneRenderer scene={scene} captionTracks={captionTracks} />
            </TransitionSeries.Sequence>,
          ];

          const transitionConfig = project.sceneTransitions?.[i];
          if (transitionConfig && i < project.scenes.length - 1) {
            nodes.push(
              <TransitionSeries.Transition
                key={`transition-${i}`}
                presentation={getTransitionPresentation(transitionConfig, {
                  width,
                  height,
                })}
                timing={getTransitionTiming(transitionConfig)}
              />,
            );
          }

          return nodes;
        })}
      </TransitionSeries>
      {project.audioTracks && project.audioTracks.length > 0 && (
        <AudioMixer clips={project.audioTracks} />
      )}
    </AbsoluteFill>
  );
};
