import type { CSSProperties } from "react";
import type { TextRevealStyle } from "../types";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Per-unit (char/word/line) style for a given reveal progress (can exceed 1 with spring overshoot). */
export const getRevealStyle = (
  style: TextRevealStyle,
  progress: number,
  opts: { index: number },
): CSSProperties => {
  const p = progress;
  switch (style) {
    case "fadeIn":
      return { opacity: clamp01(p) };
    case "fadeUp":
      return {
        opacity: clamp01(p * 1.5),
        transform: `translateY(${(1 - clamp01(p)) * 26}px)`,
      };
    case "slideUp":
      return {
        opacity: clamp01(p * 2),
        transform: `translateY(${(1 - p) * 60}px)`,
      };
    case "slideIn":
      return {
        opacity: clamp01(p * 2),
        transform: `translateX(${(1 - p) * 40 * (opts.index % 2 === 0 ? -1 : 1)}px)`,
      };
    case "popIn":
      return { opacity: clamp01(p * 2), transform: `scale(${p})` };
    case "blurIn":
      return {
        opacity: clamp01(p * 1.5),
        filter: `blur(${(1 - clamp01(p)) * 10}px)`,
      };
    case "typewriter":
      return { opacity: p > 0.01 ? 1 : 0 };
    case "wave":
      return {
        opacity: clamp01(p * 2),
        transform: `translateY(${Math.sin(clamp01(p) * Math.PI) * -14}px)`,
      };
    case "kineticPop":
      return {
        opacity: clamp01(p * 2),
        transform: `scale(${0.5 + clamp01(p) * 0.5}) rotate(${(1 - clamp01(p)) * (opts.index % 2 === 0 ? -8 : 8)}deg)`,
      };
    default:
      return { opacity: clamp01(p) };
  }
};
