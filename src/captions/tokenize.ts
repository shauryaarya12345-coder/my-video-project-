import type { CaptionLanguageTag, CaptionSegment, CaptionWord } from "../types";

const DEVANAGARI_RE = /[\u0900-\u097F]/;

/**
 * Common romanized-Hindi function words that show up mixed into English
 * speech ("Hinglish") — e.g. "Guys aaj hum ek very important topic discuss
 * karne wale hain." This is a best-effort heuristic, not a language model:
 * it's used only to pick sensible per-word styling, never to rewrite or
 * "correct" the transcript text itself.
 */
const ROMAN_HINDI_WORDS = new Set([
  "hum",
  "hai",
  "hain",
  "ka",
  "ki",
  "ke",
  "ko",
  "se",
  "me",
  "mein",
  "aur",
  "ek",
  "yeh",
  "ye",
  "wo",
  "woh",
  "kya",
  "kaise",
  "karna",
  "karte",
  "karenge",
  "karne",
  "wale",
  "wali",
  "bhai",
  "yaar",
  "acha",
  "accha",
  "theek",
  "thik",
  "nahi",
  "nahin",
  "haan",
  "matlab",
  "bilkul",
  "bahut",
  "bohot",
  "sab",
  "sabse",
  "abhi",
  "aaj",
  "kal",
  "kabhi",
  "phir",
  "toh",
  "to",
  "bas",
  "chalo",
  "dekho",
  "suno",
  "samjho",
  "samajh",
  "baat",
  "waqt",
  "zindagi",
  "pyaar",
  "dosti",
  "dost",
  "kar",
  "karo",
  "gaya",
  "gayi",
  "hoga",
  "hogi",
  "log",
  "logo",
  "logon",
  "apna",
  "apne",
  "apni",
  "iske",
  "uske",
  "jaise",
  "jaisa",
]);

/** Best-effort per-word language tag. Devanagari script → "hi"; known romanized Hindi tokens → "hi-Latn"; else "en". */
export const detectWordLanguage = (word: string): CaptionLanguageTag => {
  if (DEVANAGARI_RE.test(word)) return "hi";
  const bare = word.toLowerCase().replace(/[^a-z]/g, "");
  if (ROMAN_HINDI_WORDS.has(bare)) return "hi-Latn";
  return "en";
};

/** Tags every word in place and returns it — does not alter spelling/casing/order. */
export const tagWordLanguages = (words: CaptionWord[]): CaptionWord[] =>
  words.map((w) => ({ ...w, lang: w.lang ?? detectWordLanguage(w.text) }));

/** A segment is "mixed" (true Hinglish) when it contains both English and Hindi/Hinglish tokens. */
export const isMixedLanguageSegment = (segment: CaptionSegment): boolean => {
  const langs = new Set(
    segment.words.map((w) => w.lang ?? detectWordLanguage(w.text)),
  );
  const hasEnglish = langs.has("en");
  const hasHindi = langs.has("hi") || langs.has("hi-Latn");
  return hasEnglish && hasHindi;
};
