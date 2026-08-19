import type { CaptionWord } from "../../types";
import type { RepeatedPhraseHit } from "../types/transcriptAnalysis";

// eslint-disable-next-line no-misleading-character-class -- real Devanagari nasalization/visarga marks, needed for Hindi words
const WORD_CHAR_RE = /[^a-z\u0900-\u097F']/g;

/**
 * Detects likely retakes: the same short phrase spoken twice within a short
 * window (a speaker restarting a sentence). Sliding n-gram exact match —
 * deterministic, no ML.
 */
export const detectRepeatedPhrases = (
  flatWords: CaptionWord[],
  {
    windowSize = 4,
    maxGapMs = 20000,
  }: { windowSize?: number; maxGapMs?: number } = {},
): RepeatedPhraseHit[] => {
  if (flatWords.length < windowSize * 2) return [];

  const grams = new Map<string, { startMs: number; endMs: number }[]>();
  for (let i = 0; i <= flatWords.length - windowSize; i += 1) {
    const slice = flatWords.slice(i, i + windowSize);
    const key = slice
      .map((w) => w.text.toLowerCase().replace(WORD_CHAR_RE, ""))
      .filter(Boolean)
      .join(" ");
    if (key.split(" ").length < windowSize) continue;
    const occurrence = {
      startMs: slice[0].startMs,
      endMs: slice[slice.length - 1].endMs,
    };
    const existing = grams.get(key);
    if (existing) existing.push(occurrence);
    else grams.set(key, [occurrence]);
  }

  const hits: RepeatedPhraseHit[] = [];
  for (const [text, occurrences] of grams) {
    if (occurrences.length < 2) continue;
    const withinWindow = occurrences.filter(
      (occ, idx) =>
        idx === 0 || occ.startMs - occurrences[idx - 1].endMs <= maxGapMs,
    );
    if (withinWindow.length >= 2) {
      hits.push({ text, occurrences: withinWindow });
    }
  }
  return hits;
};
