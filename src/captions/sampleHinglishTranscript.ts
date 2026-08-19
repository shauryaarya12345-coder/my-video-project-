import type { CaptionSegment, CaptionTrack, CaptionWord } from "../types";
import { tagWordLanguages } from "./tokenize";

/**
 * Hand-authored SAMPLE caption data — not the output of a real transcription
 * run (there is no audio in this repo to transcribe). It exists purely to
 * demonstrate the caption renderer/presets working correctly with natural
 * Hinglish (mixed Hindi + English, in both Latin and Devanagari script) word-
 * level timestamps. Swap this for real output from
 * src/captions/transcription (see openaiWhisperProvider.ts) once you have a
 * voiceover file — the renderer itself needs no changes.
 */

const timeWords = (
  words: string[],
  startMs: number,
  msPerChar = 55,
  gapMs = 70,
): CaptionWord[] => {
  let cursor = startMs;
  return words.map((text) => {
    const duration = Math.max(160, text.length * msPerChar);
    const word: CaptionWord = {
      text,
      startMs: cursor,
      endMs: cursor + duration,
    };
    cursor += duration + gapMs;
    return word;
  });
};

const segment1Words = timeWords(
  [
    "Guys",
    "aaj",
    "hum",
    "ek",
    "very",
    "important",
    "topic",
    "discuss",
    "karne",
    "wale",
    "hain.",
  ],
  0,
);

const segment2Words = timeWords(
  ["ये", "topic", "आपकी", "life", "बदल", "सकता", "है।"],
  segment1Words.at(-1)!.endMs + 400,
);

const segment3Words = timeWords(
  ["So", "chaliye,", "let's", "get", "started", "right", "now!", "🚀"],
  segment2Words.at(-1)!.endMs + 400,
);

// Mark a couple of words for emphasis styling (e.g. bold/highlighted in kinetic presets).
segment1Words[5].emphasis = true; // "important"
segment3Words[6].emphasis = true; // "now!"

const segments: CaptionSegment[] = [
  {
    id: "seg-0",
    startMs: segment1Words[0].startMs,
    endMs: segment1Words.at(-1)!.endMs,
    words: tagWordLanguages(segment1Words),
  },
  {
    id: "seg-1",
    startMs: segment2Words[0].startMs,
    endMs: segment2Words.at(-1)!.endMs,
    words: tagWordLanguages(segment2Words),
  },
  {
    id: "seg-2",
    startMs: segment3Words[0].startMs,
    endMs: segment3Words.at(-1)!.endMs,
    words: tagWordLanguages(segment3Words),
  },
];

export const sampleHinglishTranscript: CaptionTrack = {
  id: "sample-hinglish",
  fps: 30,
  segments,
  source: "sample",
};
