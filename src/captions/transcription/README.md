# Transcription

Three ways to get a `CaptionTrack` (see `src/types/captions.ts`) for a real
voiceover, in order of how much they depend on external services:

## 1. Manual / local transcript (no API, no network, no cost)

If you already have a transcript — from editing software, a captions file,
or just typing it up by hand — write it directly as a `CaptionTrack` JSON
file with real word-level timestamps, then validate it:

```
npx tsx scripts/validate-transcript.ts --input path/to/transcript.json
```

This only checks structure (valid shape, non-overlapping/ordered timing,
non-empty text) — it never invents or adjusts timestamps. Whatever times you
write are used exactly as given. See the usage comment at the top of
`scripts/validate-transcript.ts` for the exact expected shape and a minimal
example.

Once it passes, import the JSON and pass it as a caption layer's `track`:

```ts
import myTranscript from "../../my-transcript.json";
// content: { type: "captions", track: myTranscript, style: {...} }
```

This is the right choice for local/offline development, and for anyone who
doesn't want to depend on `OPENAI_API_KEY`.

## 2. OpenAI Whisper API (`openaiWhisperProvider.ts`)

Real speech-to-text with word-level timestamps, via OpenAI's hosted Whisper
API. Requires `OPENAI_API_KEY` and network access — used only when you
explicitly run:

```
OPENAI_API_KEY=sk-...  npm run transcribe -- --input public/audio/voiceover.mp3
```

Nothing else in this project (Studio, rendering, other compositions) reads
`OPENAI_API_KEY` or fails without it — it's read lazily inside
`transcribe()`, only when this provider is actually invoked.

## 3. Local whisper.cpp (`localWhisperCppProvider.ts`)

A documented seam for a fully local/offline model (no API key, no per-call
network request) — see the comments in that file for what's implemented vs.
what you'd need to wire up to a local whisper.cpp binary or bindings.
