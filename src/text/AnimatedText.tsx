import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { computeProgress } from "../motion/progress";
import { staggerDelay } from "../motion/stagger";
import type {
  TextAnimationConfig,
  TextPresetName,
  TypographyStyle,
} from "../types";
import { splitText } from "./reveal";
import { getRevealStyle } from "./revealStyles";
import { resolveTypographyStyle, typographyToCss } from "./Typography";

export interface AnimatedTextProps {
  text: string;
  preset?: TextPresetName;
  style?: Partial<TypographyStyle>;
  animation?: TextAnimationConfig;
  /** Frame (on the composition timeline) this text became active. Defaults to 0 for use inside a Sequence. */
  startFrame?: number;
  /** Total duration the text stays on screen, used to drive the optional exit animation. */
  durationInFrames?: number;
}

/**
 * Kinetic typography: reveals text char-by-char, word-by-word or line-by-line
 * with staggered, eased/spring-driven motion. Falls back to static Typography
 * when no animation unit is set.
 */
export const AnimatedText: React.FC<AnimatedTextProps> = ({
  text,
  preset,
  style,
  animation,
  startFrame = 0,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - startFrame;
  const resolvedStyle = resolveTypographyStyle(preset, style);
  const baseCss = typographyToCss(resolvedStyle);

  if (!animation || animation.unit === "none") {
    return <div style={baseCss}>{text}</div>;
  }

  const units = splitText(text, animation.unit);
  const unitDuration = animation.unitDurationInFrames ?? 18;
  const stagger =
    animation.staggerFrames ?? (animation.unit === "line" ? 6 : 2);

  const exitDuration = animation.exitDurationInFrames ?? 15;
  const exitStart =
    animation.exit && durationInFrames !== undefined
      ? durationInFrames - exitDuration
      : undefined;
  const exitProgress =
    exitStart !== undefined && localFrame >= exitStart
      ? computeProgress({
          frame: localFrame - exitStart,
          durationInFrames: exitDuration,
          fps,
        })
      : 0;

  const containerStyle: CSSProperties = {
    ...baseCss,
    display: "flex",
    flexWrap: "wrap",
    justifyContent:
      resolvedStyle.textAlign === "left"
        ? "flex-start"
        : resolvedStyle.textAlign === "right"
          ? "flex-end"
          : "center",
  };

  if (animation.unit === "line") {
    containerStyle.flexDirection = "column";
  }

  return (
    <div style={containerStyle}>
      {units.map((unit) => {
        const progress = computeProgress({
          frame: localFrame,
          delayFrames:
            (animation.delayFrames ?? 0) + staggerDelay(unit.index, stagger),
          durationInFrames: unitDuration,
          easing: animation.easing,
          fps,
          clamp: false,
        });
        const revealStyle = getRevealStyle(animation.style, progress, {
          index: unit.index,
        });
        const combinedOpacity =
          (typeof revealStyle.opacity === "number" ? revealStyle.opacity : 1) *
          (1 - exitProgress);
        const exitTransform =
          exitProgress > 0 ? ` translateY(${exitProgress * 24}px)` : "";
        return (
          <span
            key={unit.index}
            style={{
              display: "inline-block",
              whiteSpace: unit.isSpace ? "pre" : "pre-wrap",
              ...revealStyle,
              opacity: combinedOpacity,
              transform: `${revealStyle.transform ?? ""}${exitTransform}`,
            }}
          >
            {unit.text}
          </span>
        );
      })}
    </div>
  );
};
