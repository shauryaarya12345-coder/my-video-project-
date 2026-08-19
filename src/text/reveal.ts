import type { TextRevealUnit } from "../types";

export interface TextUnit {
  text: string;
  index: number;
  isSpace: boolean;
}

/** Splits text into animatable units while preserving whitespace as its own token. */
export const splitText = (text: string, unit: TextRevealUnit): TextUnit[] => {
  if (unit === "line") {
    return text
      .split("\n")
      .map((t, index) => ({ text: t, index, isSpace: false }));
  }
  if (unit === "word") {
    return text
      .split(/(\s+)/)
      .filter((t) => t.length > 0)
      .map((t, index) => ({ text: t, index, isSpace: /^\s+$/.test(t) }));
  }
  if (unit === "char") {
    return [...text].map((t, index) => ({
      text: t,
      index,
      isSpace: /^\s+$/.test(t),
    }));
  }
  return [{ text, index: 0, isSpace: false }];
};
