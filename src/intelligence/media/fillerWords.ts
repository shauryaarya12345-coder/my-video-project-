import type { CaptionWord } from "../../types";
import type { FillerWordHit } from "../types/transcriptAnalysis";

/** English + Hinglish filler words/verbal tics — rule-based dictionary lookup, not ML. */
const FILLER_WORDS = new Set([
  // English
  "um",
  "umm",
  "uh",
  "uhh",
  "er",
  "erm",
  "like",
  "basically",
  "literally",
  "actually",
  "y'know",
  "know",
  "right",
  "ok",
  "okay",
  "so",
  "well",
  // Hinglish
  "matlab",
  "woh",
  "wo",
  "ki",
  "na",
  "bas",
  "toh",
  "to",
  "aise",
  "aisa",
  "vaise",
]);

// eslint-disable-next-line no-misleading-character-class -- \u0900-\u0903 are real Devanagari nasalization/visarga marks, needed to match Hindi words correctly
const WORD_CHAR_RE = /[^a-z\u0900-\u097F']/g;

const stripPunctuation = (word: string) =>
  word.toLowerCase().replace(WORD_CHAR_RE, "");

/**
 * Flags standalone filler words. Deliberately conservative: single-token
 * dictionary match only (no context modeling), which is why every hit
 * should still be reviewed by decisions/cuts.ts alongside pause length and
 * editorial importance before anything gets removed.
 */
export const detectFillerWords = (
  flatWords: CaptionWord[],
): FillerWordHit[] => {
  const hits: FillerWordHit[] = [];
  flatWords.forEach((word, index) => {
    const bare = stripPunctuation(word.text);
    if (bare.length > 0 && FILLER_WORDS.has(bare)) {
      hits.push({ word, globalWordIndex: index, term: bare });
    }
  });
  return hits;
};
