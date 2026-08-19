import type { CSSProperties } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { computeProgress } from "../motion/progress";
import type { CaptionStyle, CaptionTrack, CaptionWord } from "../types";
import { wrapCaptionWords } from "./lineWrap";
import { resolveCaptionStyle } from "./presets";

const POSITION_TO_JUSTIFY: Record<
  NonNullable<CaptionStyle["position"]>,
  CSSProperties["justifyContent"]
> = {
  top: "flex-start",
  center: "center",
  bottom: "flex-end",
};

const ENTRANCE_STYLE = (
  entrance: NonNullable<CaptionStyle["entrance"]>,
  progress: number,
): CSSProperties => {
  switch (entrance) {
    case "fadeUp":
      return {
        opacity: Math.min(1, progress * 2),
        transform: `translateY(${(1 - progress) * 18}px)`,
      };
    case "popIn":
      return {
        opacity: Math.min(1, progress * 2),
        transform: `scale(${progress})`,
      };
    case "slideIn":
      return {
        opacity: Math.min(1, progress * 2),
        transform: `translateX(${(1 - progress) * 30}px)`,
      };
    default:
      return {};
  }
};

const WordSpan: React.FC<{
  word: CaptionWord;
  active: boolean;
  style: Required<CaptionStyle>;
}> = ({ word, active, style }) => (
  <span
    style={{
      display: "inline-block",
      marginRight: "0.28em",
      color: active ? style.highlightColor : style.color,
      background: active ? style.activeWordBackground : undefined,
      borderRadius: active ? 6 : undefined,
      padding:
        active && style.activeWordBackground !== "transparent"
          ? "0 0.15em"
          : undefined,
      transform: active ? "scale(1.08)" : "scale(1)",
      fontWeight: word.emphasis ? 800 : undefined,
    }}
  >
    {word.text}
  </span>
);

/**
 * Renders active captions for the current frame from real word-level
 * timestamps (English, Hindi/Devanagari, or mixed Hinglish text is rendered
 * verbatim — nothing is translated or "normalized"). Supports sentence,
 * word-by-word and karaoke-highlight modes.
 */
export const CaptionRenderer: React.FC<{
  track: CaptionTrack;
  style: CaptionStyle;
}> = ({ track, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nowMs = (frame / fps) * 1000;
  const resolved = resolveCaptionStyle(style);

  const segment = track.segments.find(
    (s) => nowMs >= s.startMs && nowMs <= s.endMs,
  );
  if (!segment) return null;

  const activeWordIndex = segment.words.findIndex(
    (w) => nowMs >= w.startMs && nowMs < w.endMs,
  );
  const segmentStartFrame = (segment.startMs / 1000) * fps;
  const entranceProgress = computeProgress({
    frame: frame - segmentStartFrame,
    durationInFrames: 8,
    fps,
  });

  const containerStyle: CSSProperties = {
    position: "absolute",
    left: `${resolved.safeMarginPct}%`,
    right: `${resolved.safeMarginPct}%`,
    top: resolved.position === "top" ? "6%" : undefined,
    bottom: resolved.position === "bottom" ? "6%" : undefined,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 6,
    fontFamily: resolved.fontFamily,
    fontSize: resolved.fontSizePx,
    fontWeight: 700,
    textAlign: "center",
    textTransform: resolved.uppercase ? "uppercase" : undefined,
    textShadow: resolved.backgroundBox
      ? undefined
      : "0 3px 14px rgba(0,0,0,0.65)",
    ...ENTRANCE_STYLE(resolved.entrance, entranceProgress),
  };

  if (resolved.position === "center") {
    containerStyle.top = "50%";
    containerStyle.transform =
      `${containerStyle.transform ?? ""} translateY(-50%)`.trim();
  }

  const boxStyle: CSSProperties = resolved.backgroundBox
    ? {
        background: "rgba(0,0,0,0.6)",
        borderRadius: resolved.borderRadiusPx,
        padding: "0.35em 0.7em",
      }
    : {};

  if (resolved.mode === "word-by-word") {
    const word =
      activeWordIndex >= 0 ? segment.words[activeWordIndex] : segment.words[0];
    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          justifyContent: POSITION_TO_JUSTIFY[resolved.position],
        }}
      >
        <div style={containerStyle}>
          <div style={boxStyle}>
            <WordSpan word={word} active style={resolved} />
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  const lines = wrapCaptionWords(
    segment.words,
    resolved.maxCharsPerLine,
    resolved.maxLines,
  );

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        justifyContent: POSITION_TO_JUSTIFY[resolved.position],
      }}
    >
      <div style={containerStyle}>
        {lines.map((line, i) => (
          <div key={i} style={boxStyle}>
            {line.words.map((word, wi) => {
              const globalIndex = segment.words.indexOf(word);
              const isActive =
                resolved.mode === "karaoke" && globalIndex === activeWordIndex;
              return (
                <WordSpan
                  key={wi}
                  word={word}
                  active={isActive}
                  style={resolved}
                />
              );
            })}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
