import type { TranscriptionProvider } from "./provider";

/**
 * Seam for a fully local/offline transcription pipeline using whisper.cpp
 * via `@remotion/install-whisper-cpp` (https://remotion.dev/docs/install-whisper-cpp).
 *
 * Not implemented out of the box — it requires installing that package and
 * downloading a model binary (tens to hundreds of MB), which this project
 * won't do silently. To wire it up:
 *
 *   npm install @remotion/install-whisper-cpp
 *   npx remotion-install-whisper-cpp   # downloads whisper.cpp + a model
 *
 * then implement `transcribe()` below using that package's `transcribe()`
 * helper, mapping its word list into the same CaptionTrack shape that
 * openaiWhisperProvider.ts produces.
 */
export const localWhisperCppProvider: TranscriptionProvider = {
  name: "whisper-cpp-local",
  async transcribe() {
    throw new Error(
      "localWhisperCppProvider is a stub. Install @remotion/install-whisper-cpp and implement " +
        "transcribe() here — see the comment at the top of this file.",
    );
  },
};
