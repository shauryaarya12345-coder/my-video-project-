import { AnimatedText } from "../../text/AnimatedText";
import type { TextContent } from "../../types";

export const TextContentRenderer: React.FC<{
  content: TextContent;
  durationInFrames: number;
}> = ({ content, durationInFrames }) => (
  <div style={{ width: content.widthPct ? `${content.widthPct}%` : "100%" }}>
    <AnimatedText
      text={content.text}
      preset={content.preset}
      style={content.style}
      animation={content.animation}
      durationInFrames={durationInFrames}
    />
  </div>
);
