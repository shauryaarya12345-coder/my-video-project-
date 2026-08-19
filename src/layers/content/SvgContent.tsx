import { useMemo } from "react";
import { getLength } from "@remotion/paths";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { computeProgress } from "../../motion/progress";
import type { SvgContent } from "../../types";

const resolveSrc = (src: string) =>
  src.startsWith("http") || src.startsWith("data:") ? src : staticFile(src);

/** Renders a raw SVG path (with optional draw-on animation) or a static SVG asset. */
export const SvgContentRenderer: React.FC<{ content: SvgContent }> = ({
  content,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const {
    path,
    src,
    viewBox = "0 0 100 100",
    fill = "none",
    stroke = "#ffffff",
    strokeWidth = 2,
    animateDraw,
  } = content;

  const length = useMemo(() => (path ? getLength(path) : 0), [path]);

  if (src) {
    return (
      <Img
        src={resolveSrc(src)}
        style={{ width: "100%", height: "100%", objectFit: "contain" }}
        alt=""
      />
    );
  }

  if (!path) return null;

  const progress = animateDraw
    ? computeProgress({ frame, durationInFrames: 40, fps })
    : 1;
  const dashOffset = length * (1 - progress);

  return (
    <svg
      viewBox={viewBox}
      style={{ width: "100%", height: "100%", overflow: "visible" }}
    >
      <path
        d={path}
        fill={animateDraw && progress < 0.98 ? "none" : fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={animateDraw ? length : undefined}
        strokeDashoffset={animateDraw ? dashOffset : undefined}
      />
    </svg>
  );
};
