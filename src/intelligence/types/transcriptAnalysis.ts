import type { CaptionTrack, CaptionWord } from "../../types";

/**
 * Speech-level analysis derived from a real CaptionTrack (real word-level
 * timestamps — from src/captions/transcription, never fabricated). This is
 * pure arithmetic over existing data: gap detection, a filler-word
 * dictionary, and repeated-phrase matching — no ML required.
 */

export type PauseClass = "micro" | "natural" | "long" | "dead-air";

export interface PauseInfo {
  startMs: number;
  endMs: number;
  durationMs: number;
  /** Index into `flatWords` of the word this pause immediately follows (-1 = before the first word). */
  afterWordIndex: number;
  classification: PauseClass;
}

export interface FillerWordHit {
  word: CaptionWord;
  globalWordIndex: number;
  term: string;
}

export interface RepeatedPhraseHit {
  text: string;
  occurrences: { startMs: number; endMs: number }[];
}

export interface TranscriptAnalysis {
  track: CaptionTrack;
  /** All words across all segments, flattened and in order, for easy indexing. */
  flatWords: CaptionWord[];
  pauses: PauseInfo[];
  fillerWords: FillerWordHit[];
  repeatedPhrases: RepeatedPhraseHit[];
  totalSpeechMs: number;
  totalDurationMs: number;
  /** 0-1: fraction of the track's span that is actual speech (not pause). */
  speechDensity: number;
}
