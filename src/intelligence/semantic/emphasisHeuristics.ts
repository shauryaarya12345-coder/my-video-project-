import type { CaptionSegment } from "../../types";

/** Intensifiers/superlatives common in both English and Hinglish speech that usually mark emphasis. */
const INTENSIFIERS = new Set([
  "very",
  "extremely",
  "incredibly",
  "huge",
  "massive",
  "amazing",
  "crucial",
  "critical",
  "important",
  "never",
  "always",
  "biggest",
  "best",
  "worst",
  "first",
  "only",
  "literally",
  "insane",
  "unbelievable",
  "bilkul",
  "bahut",
  "bohot",
  "ekdum",
]);

const HOOK_PHRASES = [
  "guys",
  "did you know",
  "here's",
  "here is",
  "imagine",
  "what if",
  "listen",
  "stop",
  "wait",
  "you won't believe",
  "nobody tells you",
];

const NUMBER_OR_STAT_RE = /^\d+([.,]\d+)?%?$/;
// eslint-disable-next-line no-misleading-character-class -- real Devanagari nasalization/visarga marks, needed for Hindi words
const WORD_CHAR_RE = /[^a-z0-9%.,\u0900-\u097F]/g;

const segmentText = (segment: CaptionSegment) =>
  segment.words.map((w) => w.text).join(" ");

/** Rule-based (regex/dictionary), not ML — flags candidate emphasis words within a segment. */
export const findEmphasisWords = (segment: CaptionSegment): string[] => {
  const found: string[] = [];
  for (const word of segment.words) {
    const bare = word.text.toLowerCase().replace(WORD_CHAR_RE, "");
    const isUpperCaseWord = /^[A-Z]{2,}$/.test(
      word.text.replace(/[^A-Za-z]/g, ""),
    );
    const isEmphaticPunctuation = /[!?]$/.test(word.text);
    if (
      word.emphasis ||
      isUpperCaseWord ||
      INTENSIFIERS.has(bare) ||
      NUMBER_OR_STAT_RE.test(bare) ||
      isEmphaticPunctuation
    ) {
      found.push(word.text);
    }
  }
  return found;
};

/**
 * Rough hookiness heuristic (0-1) — direct address, a hook-phrase opener, a
 * question, or an emphasis-heavy first segment. Only meaningful near the
 * start of the video; deliberately capped well below 1 since this is a
 * keyword rule, not real language understanding.
 */
export const scoreHookiness = (
  segment: CaptionSegment,
  indexAmongSegments: number,
): number => {
  if (indexAmongSegments > 1) return 0;
  const text = segmentText(segment).toLowerCase();
  let score = 0.15;
  if (HOOK_PHRASES.some((phrase) => text.includes(phrase))) score += 0.35;
  if (text.includes("?")) score += 0.15;
  if (/\byou\b/.test(text)) score += 0.1;
  const emphasisCount = findEmphasisWords(segment).length;
  score += Math.min(0.25, emphasisCount * 0.08);
  return Math.min(0.9, score);
};
