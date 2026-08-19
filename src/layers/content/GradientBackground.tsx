import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { GradientBackgroundContent } from "../../types";

export const GradientBackgroundRenderer: React.FC<{
  content: GradientBackgroundContent;
}> = ({ content }) => {
  const frame = useCurrentFrame();
  const { colors, angleDeg = 135, kind = "linear", animate } = content;
  const angle = animate ? angleDeg + frame * 0.3 : angleDeg;
  const gradient =
    kind === "radial"
      ? `radial-gradient(circle at 50% 50%, ${colors.join(", ")})`
      : `linear-gradient(${angle}deg, ${colors.join(", ")})`;

  return <AbsoluteFill style={{ background: gradient }} />;
};
