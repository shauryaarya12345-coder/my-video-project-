import { AbsoluteFill } from "remotion";
import type { SolidBackgroundContent } from "../../types";

export const SolidBackgroundRenderer: React.FC<{
  content: SolidBackgroundContent;
}> = ({ content }) => (
  <AbsoluteFill style={{ backgroundColor: content.color }} />
);
