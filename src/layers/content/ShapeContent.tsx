import {
  Circle,
  Ellipse,
  Polygon,
  Rect,
  Star,
  Triangle,
} from "@remotion/shapes";
import type { ShapeContent } from "../../types";

export const ShapeContentRenderer: React.FC<{ content: ShapeContent }> = ({
  content,
}) => {
  const {
    shape,
    fill = "#ffffff",
    stroke,
    strokeWidth,
    widthPx = 200,
    heightPx = 200,
    cornerRadius,
    points = 5,
  } = content;
  const common = { fill, stroke, strokeWidth };
  const minDim = Math.min(widthPx, heightPx);

  switch (shape) {
    case "rect":
      return (
        <Rect
          width={widthPx}
          height={heightPx}
          cornerRadius={cornerRadius}
          {...common}
        />
      );
    case "circle":
      return <Circle radius={minDim / 2} {...common} />;
    case "ellipse":
      return <Ellipse rx={widthPx / 2} ry={heightPx / 2} {...common} />;
    case "triangle":
      return (
        <Triangle
          length={widthPx}
          direction="up"
          cornerRadius={cornerRadius}
          {...common}
        />
      );
    case "star":
      return (
        <Star
          points={points}
          innerRadius={minDim * 0.22}
          outerRadius={minDim / 2}
          cornerRadius={cornerRadius}
          {...common}
        />
      );
    case "polygon":
      return (
        <Polygon
          points={points}
          radius={minDim / 2}
          cornerRadius={cornerRadius}
          {...common}
        />
      );
    case "line":
      return (
        <svg
          width={widthPx}
          height={Math.max(4, strokeWidth ?? 4)}
          style={{ overflow: "visible" }}
        >
          <line
            x1={0}
            y1={0}
            x2={widthPx}
            y2={0}
            stroke={stroke ?? fill}
            strokeWidth={strokeWidth ?? 4}
          />
        </svg>
      );
    default:
      return null;
  }
};
