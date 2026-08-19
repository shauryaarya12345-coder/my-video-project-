import { readFile } from "node:fs/promises";
import type { CaptionSegment, CaptionTrack, CaptionWord } from "../../types";
import { tagWordLanguages } from "../tokenize";
import type { TranscriptionProvider, TranscriptionRequest } from "./provider";

/**
 * Real transcription via the OpenAI /audio/transcriptions endpoint
 * (word-level timestamps). Node-only (uses fs) — intentionally never
 * imported by any Remotion composition/component, only by scripts/transcribe.ts,
 * so it can never end up in the browser render bundle.
 *
 * Requires OPENAI_API_KEY in the environment. No key is hard-coded or
 * invented here — set it via a .env file (untracked) or your shell/CI secrets:
 *   OPENAI_API_KEY=sk-...  npm run transcribe -- --input path/to/audio.mp3
 */

const OPENAI_TRANSCRIPTIONS_URL =
  "https://api.openai.com/v1/audio/transcriptions";
const SEGMENT_GAP_MS = 700;
const MAX_WORDS_PER_SEGMENT = 14;

interface OpenAiVerboseWord {
  word: string;
  start: number;
  end: number;
}

interface OpenAiVerboseResponse {
  words?: OpenAiVerboseWord[];
}

const groupWordsIntoSegments = (words: CaptionWord[]): CaptionSegment[] => {
  const segments: CaptionSegment[] = [];
  let current: CaptionWord[] = [];
  let segmentIndex = 0;

  const flush = () => {
    if (current.length === 0) return;
    segments.push({
      id: `seg-${segmentIndex++}`,
      startMs: current[0].startMs,
      endMs: current[current.length - 1].endMs,
      words: current,
    });
    current = [];
  };

  words.forEach((word, i) => {
    const previous = words[i - 1];
    const gap = previous ? word.startMs - previous.endMs : 0;
    if (
      current.length > 0 &&
      (gap > SEGMENT_GAP_MS || current.length >= MAX_WORDS_PER_SEGMENT)
    ) {
      flush();
    }
    current.push(word);
  });
  flush();

  return segments;
};

export const openAiWhisperProvider: TranscriptionProvider = {
  name: "openai-whisper-api",
  async transcribe({
    mediaPath,
    languageHint,
  }: TranscriptionRequest): Promise<CaptionTrack> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "OPENAI_API_KEY is not set. Add it to your environment (.env, shell export, or CI secret) " +
          "before running transcription — see src/captions/transcription/README.md.",
      );
    }

    const fileBuffer = await readFile(mediaPath);
    const form = new FormData();
    form.append(
      "file",
      new Blob([fileBuffer]),
      mediaPath.split("/").pop() ?? "audio.mp3",
    );
    form.append("model", "whisper-1");
    form.append("response_format", "verbose_json");
    form.append("timestamp_granularities[]", "word");
    if (languageHint && languageHint !== "auto") {
      form.append("language", languageHint);
    }

    const response = await fetch(OPENAI_TRANSCRIPTIONS_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
    });

    if (!response.ok) {
      throw new Error(
        `OpenAI transcription failed (${response.status}): ${await response.text()}`,
      );
    }

    const data = (await response.json()) as OpenAiVerboseResponse;
    const words = tagWordLanguages(
      (data.words ?? []).map((w) => ({
        text: w.word,
        startMs: w.start * 1000,
        endMs: w.end * 1000,
      })),
    );

    return {
      id: `transcript-${Date.now()}`,
      fps: 30,
      segments: groupWordsIntoSegments(words),
      source: "transcription-api",
    };
  },
};
