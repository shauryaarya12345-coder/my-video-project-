import type { CaptionWord } from "../types";

export interface WrappedCaptionLine {
  words: CaptionWord[];
}

/** Greedily wraps words into lines that respect a max-characters-per-line budget (safe-margin friendly). */
export const wrapCaptionWords = (
  words: CaptionWord[],
  maxCharsPerLine = 32,
  maxLines?: number,
): WrappedCaptionLine[] => {
  const lines: WrappedCaptionLine[] = [];
  let current: CaptionWord[] = [];
  let currentLength = 0;

  for (const word of words) {
    const additionalLength = word.text.length + (current.length > 0 ? 1 : 0);
    if (
      currentLength + additionalLength > maxCharsPerLine &&
      current.length > 0
    ) {
      lines.push({ words: current });
      current = [];
      currentLength = 0;
    }
    current.push(word);
    currentLength += additionalLength;
  }
  if (current.length > 0) lines.push({ words: current });

  if (maxLines && lines.length > maxLines) {
    return lines.slice(lines.length - maxLines);
  }
  return lines;
};
