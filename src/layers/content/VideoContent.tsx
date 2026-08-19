import { OffthreadVideo, staticFile, useVideoConfig } from "remotion";
import type { VideoContent } from "../../types";

const resolveSrc = (src: string) =>
  src.startsWith("http") ? src : staticFile(src);

export const VideoContentRenderer: React.FC<{ content: VideoContent }> = ({
  content,
}) => {
  const { fps } = useVideoConfig();
  const {
    src,
    fit = "cover",
    volume = 1,
    startFromSeconds,
    playbackRate,
    muted,
    borderRadiusPx = 0,
  } = content;

  return (
    <OffthreadVideo
      src={resolveSrc(src)}
      volume={muted ? 0 : volume}
      playbackRate={playbackRate}
      trimBefore={
        startFromSeconds ? Math.round(startFromSeconds * fps) : undefined
      }
      style={{
        width: "100%",
        height: "100%",
        objectFit: fit,
        borderRadius: borderRadiusPx,
      }}
    />
  );
};
