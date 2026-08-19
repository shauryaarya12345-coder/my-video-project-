import type { CSSProperties, ReactNode } from "react";
import type { TextPresetName, TypographyStyle } from "../types";
import { DEFAULT_TYPOGRAPHY_STYLE, TEXT_PRESETS } from "./presets";

export const resolveTypographyStyle = (
  preset?: TextPresetName,
  overrides?: Partial<TypographyStyle>,
): TypographyStyle => ({
  ...DEFAULT_TYPOGRAPHY_STYLE,
  ...(preset ? TEXT_PRESETS[preset] : {}),
  ...overrides,
});

export const typographyToCss = (style: TypographyStyle): CSSProperties => ({
  fontFamily: style.fontFamily,
  fontWeight: style.fontWeight,
  fontSize: style.fontSizePx,
  letterSpacing: style.letterSpacingPx,
  lineHeight: style.lineHeight,
  textAlign: style.textAlign,
  textTransform: style.uppercase ? "uppercase" : undefined,
  fontStyle: style.italic ? "italic" : undefined,
  color: style.gradient ? "transparent" : style.color,
  backgroundImage: style.gradient,
  backgroundClip: style.gradient ? "text" : undefined,
  WebkitBackgroundClip: style.gradient ? "text" : undefined,
  WebkitTextStroke: style.strokeColor
    ? `${style.strokeWidthPx ?? 1}px ${style.strokeColor}`
    : undefined,
  textShadow:
    [
      style.shadow,
      style.glowColor
        ? `0 0 ${style.glowIntensityPx ?? 20}px ${style.glowColor}`
        : undefined,
    ]
      .filter(Boolean)
      .join(", ") || undefined,
  margin: 0,
  whiteSpace: "pre-wrap",
});

export interface TypographyProps {
  text: string;
  preset?: TextPresetName;
  style?: Partial<TypographyStyle>;
  as?: "div" | "span" | "h1" | "h2" | "p";
  children?: ReactNode;
}

/** Static (non-animated) styled text: fonts, gradients, stroke, shadow, glow, background box. */
export const Typography: React.FC<TypographyProps> = ({
  text,
  preset,
  style,
  as = "div",
  children,
}) => {
  const resolved = resolveTypographyStyle(preset, style);
  const Tag = as;
  const content = (
    <Tag style={typographyToCss(resolved)}>{children ?? text}</Tag>
  );

  if (resolved.backgroundBox) {
    return (
      <div
        style={{
          display: "inline-block",
          background: resolved.backgroundBox.color,
          padding: resolved.backgroundBox.paddingPx ?? 16,
          borderRadius: resolved.backgroundBox.borderRadiusPx ?? 8,
        }}
      >
        {content}
      </div>
    );
  }

  return content;
};
