/**
 * Real media analysis (Phase 1) via @remotion/media-parser — reads actual
 * duration/fps/dimensions/codec/track data from a file on disk. Node-only
 * (uses the Node file reader), so — like the transcription providers — this
 * is never imported by a Composition/component, only by scripts/analyze-media.ts
 * or other Node-side tooling.
 *
 * Note: @remotion/media-parser's `parseMedia` is marked deprecated upstream
 * in favor of Remotion's newer "Mediabunny" integration
 * (https://www.remotion.dev/docs/mediabunny/metadata). It is still shipped
 * and fully functional in the installed version, so it's used here rather
 * than pulling in an unvetted extra dependency — swap the implementation
 * inside this file if you migrate.
 *
 * What this does NOT do: shot-boundary detection, shot-type classification,
 * or motion-intensity estimation. Those require a pixel-level pass over
 * decoded frames (optical flow / a vision model) — genuinely out of scope
 * for a metadata parser. `MediaAnalysis.shots` is left undefined here; wire
 * up a real CV pipeline (e.g. sample frames with @remotion/renderer's
 * `extractFrames` and run them through a vision model) and populate it if
 * you need that signal — never fabricate it.
 */
import { parseMedia } from "@remotion/media-parser";
import { nodeReader } from "@remotion/media-parser/node";
import type {
  AudioTrackInfo,
  MediaAnalysis,
  VideoTrackInfo,
} from "../types/media";

export const analyzeMedia = async (src: string): Promise<MediaAnalysis> => {
  const result = await parseMedia({
    src,
    reader: nodeReader,
    acknowledgeRemotionLicense: true,
    fields: {
      durationInSeconds: true,
      fps: true,
      dimensions: true,
      tracks: true,
      container: true,
      videoCodec: true,
      audioCodec: true,
    },
  });

  const videoTracks: VideoTrackInfo[] = result.tracks
    .filter(
      (t): t is Extract<typeof t, { type: "video" }> => t.type === "video",
    )
    .map((t) => ({
      trackId: t.trackId,
      codec: t.codec,
      width: t.width,
      height: t.height,
      fps: t.fps,
      rotation: t.rotation,
    }));

  const audioTracks: AudioTrackInfo[] = result.tracks
    .filter(
      (t): t is Extract<typeof t, { type: "audio" }> => t.type === "audio",
    )
    .map((t) => ({
      trackId: t.trackId,
      codec: t.codec,
      sampleRate: t.sampleRate,
      numberOfChannels: t.numberOfChannels,
    }));

  return {
    src,
    durationInSeconds: result.durationInSeconds ?? 0,
    fps: result.fps,
    dimensions: result.dimensions,
    aspectRatio: result.dimensions
      ? result.dimensions.width / result.dimensions.height
      : null,
    container: result.container,
    videoTracks,
    audioTracks,
    hasAudio: audioTracks.length > 0,
    hasVideo: videoTracks.length > 0,
    analyzedAt: new Date().toISOString(),
  };
};
