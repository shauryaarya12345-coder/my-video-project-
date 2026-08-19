import { Img, staticFile } from "remotion";
import type { ImageContent } from "../../types";

const resolveSrc = (src: string) =>
  src.startsWith("http") || src.startsWith("data:") ? src : staticFile(src);

export const ImageContentRenderer: React.FC<{ content: ImageContent }> = ({
  content,
}) => {
  const { src, fit = "cover", borderRadiusPx = 0 } = content;
  return (
    <Img
      src={resolveSrc(src)}
      style={{
        width: "100%",
        height: "100%",
        objectFit: fit,
        borderRadius: borderRadiusPx,
      }}
    />
  );
};
