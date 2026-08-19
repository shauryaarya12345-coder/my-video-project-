/**
 * CLI: validate a manually-authored transcript JSON file against the
 * `CaptionTrack` shape the caption renderer and AI Editor both consume —
 * without ever calling a transcription API.
 *
 * This is the local fallback for "I have a transcript already (or typed one
 * up by hand) and don't want to pay for/depend on OpenAI Whisper." Word
 * timestamps you supply are used exactly as given — this script only checks
 * structure and internal consistency, it never invents or adjusts timing.
 *
 * Usage:
 *   npx tsx scripts/validate-transcript.ts --input path/to/transcript.json
 *
 * Expected shape (see src/types/captions.ts for the full type):
 *   {
 *     "id": "my-video-transcript",
 *     "fps": 30,
 *     "source": "manual",
 *     "segments": [
 *       { "id": "seg-1", "startMs": 0, "endMs": 1200,
 *         "words": [ { "text": "Hello", "startMs": 0, "endMs": 400 }, ... ] }
 *     ]
 *   }
 *
 * A track that passes this check can be dropped straight into a project's
 * captions layer, e.g.:
 *   import myTranscript from "../../my-transcript.json";
 *   content: { type: "captions", track: myTranscript, style: {...} }
 */
import { readFileSync } from "node:fs";
import type { CaptionTrack, CaptionWord } from "../src/types";

const parseArgs = (argv: string[]) => {
  const args = new Map<string, string>();
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith("--")) {
      args.set(argv[i].slice(2), argv[i + 1] ?? "true");
    }
  }
  return args;
};

const errors: string[] = [];
const warnings: string[] = [];

const isFiniteNumber = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

const validateWord = (word: unknown, path: string) => {
  if (typeof word !== "object" || word === null) {
    errors.push(`${path}: expected an object, got ${typeof word}`);
    return;
  }
  const w = word as Partial<CaptionWord>;
  if (typeof w.text !== "string" || w.text.length === 0) {
    errors.push(`${path}.text: expected a non-empty string`);
  }
  if (!isFiniteNumber(w.startMs)) errors.push(`${path}.startMs: expected a finite number`);
  if (!isFiniteNumber(w.endMs)) errors.push(`${path}.endMs: expected a finite number`);
  if (isFiniteNumber(w.startMs) && isFiniteNumber(w.endMs) && w.endMs < w.startMs) {
    errors.push(`${path}: endMs (${w.endMs}) is before startMs (${w.startMs})`);
  }
};

const main = () => {
  const args = parseArgs(process.argv.slice(2));
  const input = args.get("input");
  if (!input) {
    console.error("Missing --input <path-to-transcript.json>");
    process.exit(1);
  }

  let raw: string;
  try {
    raw = readFileSync(input, "utf-8");
  } catch (err) {
    console.error(`Could not read ${input}: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }

  let track: Partial<CaptionTrack>;
  try {
    track = JSON.parse(raw);
  } catch (err) {
    console.error(`${input} is not valid JSON: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }

  if (typeof track.id !== "string" || track.id.length === 0) errors.push(`"id": expected a non-empty string`);
  if (!isFiniteNumber(track.fps) || track.fps <= 0) errors.push(`"fps": expected a positive number`);
  if (!Array.isArray(track.segments) || track.segments.length === 0) {
    errors.push(`"segments": expected a non-empty array`);
  } else {
    let previousEndMs = -Infinity;
    track.segments.forEach((segment, i) => {
      const path = `segments[${i}]`;
      if (typeof segment.id !== "string") errors.push(`${path}.id: expected a string`);
      if (!isFiniteNumber(segment.startMs)) errors.push(`${path}.startMs: expected a finite number`);
      if (!isFiniteNumber(segment.endMs)) errors.push(`${path}.endMs: expected a finite number`);
      if (isFiniteNumber(segment.startMs) && segment.startMs < previousEndMs) {
        warnings.push(`${path}.startMs (${segment.startMs}) overlaps the previous segment (ended ${previousEndMs}).`);
      }
      if (isFiniteNumber(segment.endMs)) previousEndMs = segment.endMs;
      if (!Array.isArray(segment.words) || segment.words.length === 0) {
        errors.push(`${path}.words: expected a non-empty array`);
      } else {
        segment.words.forEach((word: unknown, j: number) => validateWord(word, `${path}.words[${j}]`));
      }
    });
  }

  if (track.source && !["manual", "transcription-api", "sample"].includes(track.source)) {
    warnings.push(`"source": "${track.source}" is not one of manual/transcription-api/sample (informational field, won't break rendering).`);
  }

  console.log(`Validating ${input} as a CaptionTrack...\n`);
  for (const w of warnings) console.log(`  ⚠ ${w}`);
  for (const e of errors) console.log(`  ✗ ${e}`);

  if (errors.length > 0) {
    console.log(`\nFAILED — ${errors.length} error(s), ${warnings.length} warning(s).`);
    process.exit(1);
  }
  console.log(`\nPASSED — ${warnings.length} warning(s). This file is a valid CaptionTrack.`);
};

main();
