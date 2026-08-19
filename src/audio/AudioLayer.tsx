import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import type { AudioClipConfig } from "../types";
import { computeDuckingMultiplier } from "./ducking";
import { computeFadeVolume } from "./envelope";

const resolveSrc = (src: string) =>
  src.startsWith("http") ? src : staticFile(src);

export interface AudioLayerProps {
  clip: AudioClipConfig;
  /** Pass the full track list to enable ducking against other clips (e.g. voiceover ducking music). */
  allClipsForDucking?: AudioClipConfig[];
}

/** A single audio clip (music/voiceover/sfx) with fades, ducking and optional trim/loop. */
export const AudioLayer: React.FC<AudioLayerProps> = ({
  clip,
  allClipsForDucking = [],
}) => {
  const { fps } = useVideoConfig();
  const startFrame = clip.startFrame ?? 0;
  const durationInFrames = clip.durationInFrames ?? Number.MAX_SAFE_INTEGER;

  return (
    <Sequence
      from={startFrame}
      durationInFrames={durationInFrames}
      layout="none"
      name={`audio-${clip.id}`}
    >
      <Audio
        src={resolveSrc(clip.src)}
        loop={clip.loop}
        trimBefore={
          clip.startFromSeconds
            ? Math.round(clip.startFromSeconds * fps)
            : undefined
        }
        volume={(localFrame) => {
          const base = clip.volume ?? 1;
          const fadeVolume = computeFadeVolume(
            localFrame,
            durationInFrames,
            clip.fadeInFrames ?? 0,
            clip.fadeOutFrames ?? 0,
          );
          const duckMultiplier = allClipsForDucking.length
            ? computeDuckingMultiplier(
                clip,
                allClipsForDucking,
                startFrame + localFrame,
              )
            : 1;
          return Math.max(0, Math.min(1, base * fadeVolume * duckMultiplier));
        }}
      />
    </Sequence>
  );
};
