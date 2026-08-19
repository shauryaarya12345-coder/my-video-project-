/**
 * CLI: transcribe an audio/video file into a CaptionTrack JSON file that the
 * caption renderer (src/captions/CaptionRenderer.tsx) can consume directly.
 *
 * This script is intentionally NOT part of the Remotion render — it's a
 * one-off Node tool you run yourself, once, to turn a real voiceover into
 * real word-level timestamps.
 *
 * Usage:
 *   OPENAI_API_KEY=sk-...  npx tsx scripts/transcribe.ts --input public/audio/voiceover.mp3 --out src/data/voiceoverCaptions.json
 *
 * Flags:
 *   --input      path to the audio/video file to transcribe (required)
 *   --out        where to write the CaptionTrack JSON (default: src/data/<input-basename>.captions.json)
 *   --provider   "openai" (default) or "whisper-cpp" (see src/captions/transcription)
 *   --lang       "en" | "hi" | "auto" (default: "auto") — Hinglish speech transcribes best with "auto" or "hi"
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, parse } from "node:path";
import { getTranscriptionProvider } from "../src/captions/transcription";
import type { TranscriptionProviderName } from "../src/captions/transcription";

const parseArgs = (argv: string[]) => {
  const args = new Map<string, string>();
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith("--")) {
      const key = argv[i].slice(2);
      const value =
        argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : "true";
      args.set(key, value);
    }
  }
  return args;
};

const main = async () => {
  const args = parseArgs(process.argv.slice(2));
  const input = args.get("input");
  if (!input) {
    console.error("Missing --input <path-to-audio-or-video-file>");
    process.exit(1);
  }

  const providerName =
    (args.get("provider") as TranscriptionProviderName) ?? "openai";
  const languageHint = (args.get("lang") as "en" | "hi" | "auto") ?? "auto";
  const { name: parsedName } = parse(input);
  const outPath =
    args.get("out") ?? join("src", "data", `${parsedName}.captions.json`);

  const provider = getTranscriptionProvider(providerName);
  console.log(`Transcribing "${input}" with provider "${provider.name}"...`);
  const track = await provider.transcribe({ mediaPath: input, languageHint });

  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, JSON.stringify(track, null, 2), "utf-8");
  console.log(`Wrote ${track.segments.length} caption segments to ${outPath}`);
};

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
