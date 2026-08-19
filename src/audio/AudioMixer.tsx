import type { AudioClipConfig } from "../types";
import { AudioLayer } from "./AudioLayer";

/** Renders a set of audio clips (music/voiceover/sfx) as a mixed multi-track bed with cross-clip ducking. */
export const AudioMixer: React.FC<{ clips: AudioClipConfig[] }> = ({
  clips,
}) => (
  <>
    {clips.map((clip) => (
      <AudioLayer key={clip.id} clip={clip} allClipsForDucking={clips} />
    ))}
  </>
);
