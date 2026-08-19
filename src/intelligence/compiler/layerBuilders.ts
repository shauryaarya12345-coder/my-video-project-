import { TEXT_ANIMATION_PRESETS } from "../../presets/textAnimationPresets";
import type {
  CaptionSegment,
  CaptionTrack,
  CaptionWord,
  EffectConfig,
  Layer,
} from "../../types";
import type { BrollOpportunity, GraphicOpportunity } from "../types/semantic";
import type { TranscriptAnalysis } from "../types/transcriptAnalysis";
import type { KeptRange } from "./timeMapping";
import { mapOriginalMsToOutputMs, msToFrames } from "./timeMapping";

type OriginalTimeSpan = Pick<KeptRange, "originalStartMs" | "originalEndMs">;

export interface ScaleWindow {
  startMs: number;
  endMs: number;
  scalePercent: number;
  reason?: string;
}

/** Splits a kept original-time range into pieces, inserting a scaled piece wherever a window overlaps it. */
export const splitRangeByScaleWindows = (
  range: OriginalTimeSpan,
  windows: ScaleWindow[],
): { startMs: number; endMs: number; scalePercent: number }[] => {
  const clipped = windows
    .map((w) => ({
      startMs: Math.max(w.startMs, range.originalStartMs),
      endMs: Math.min(w.endMs, range.originalEndMs),
      scalePercent: w.scalePercent,
    }))
    .filter((w) => w.endMs > w.startMs)
    .sort((a, b) => a.startMs - b.startMs);

  const pieces: { startMs: number; endMs: number; scalePercent: number }[] = [];
  let cursor = range.originalStartMs;
  for (const window of clipped) {
    if (window.startMs > cursor) {
      pieces.push({
        startMs: cursor,
        endMs: window.startMs,
        scalePercent: 100,
      });
    }
    pieces.push({
      startMs: Math.max(cursor, window.startMs),
      endMs: window.endMs,
      scalePercent: window.scalePercent,
    });
    cursor = Math.max(cursor, window.endMs);
  }
  if (cursor < range.originalEndMs) {
    pieces.push({
      startMs: cursor,
      endMs: range.originalEndMs,
      scalePercent: 100,
    });
  }
  return pieces.filter((p) => p.endMs > p.startMs);
};

/**
 * Turns one surviving (post-cut) span of the source video into one or more
 * sequential video Layers — split at punch-in boundaries so a
 * CameraMoveDecision becomes a real, existing-primitive `transform.scale` +
 * a short `zoomIn` entrance, never a new rendering mechanism.
 */
export const buildVideoLayersForKeptRange = ({
  range,
  cameraMoves,
  fps,
  src,
  effects,
  startingLocalFrame,
  zIndex,
}: {
  range: OriginalTimeSpan;
  cameraMoves: ScaleWindow[];
  fps: number;
  src: string;
  effects: EffectConfig[];
  startingLocalFrame: number;
  zIndex: number;
}): { layers: Layer[]; nextLocalFrame: number } => {
  const pieces = splitRangeByScaleWindows(range, cameraMoves);
  const layers: Layer[] = [];
  let localFrame = startingLocalFrame;

  pieces.forEach((piece, index) => {
    const durationInFrames = Math.max(
      1,
      msToFrames(piece.endMs - piece.startMs, fps),
    );
    const isPunchIn = piece.scalePercent !== 100;
    layers.push({
      id: `video-${range.originalStartMs}-${piece.startMs}-${index}`,
      content: {
        type: "video",
        src,
        fit: "cover",
        startFromSeconds: piece.startMs / 1000,
      },
      transform: { scale: piece.scalePercent / 100 },
      animation: isPunchIn
        ? {
            entrance: {
              name: "zoomIn",
              durationInFrames: Math.min(8, durationInFrames),
            },
          }
        : undefined,
      effects: effects.length > 0 ? effects : undefined,
      startFrame: localFrame,
      durationInFrames,
      zIndex,
    });
    localFrame += durationInFrames;
  });

  return { layers, nextLocalFrame: localFrame };
};

/**
 * Builds a scene-local CaptionTrack: remaps each word's timestamp from the
 * original recording's timeline to this scene's own local time (via the
 * kept-ranges ripple mapping), and drops any word that fell entirely inside
 * a removed range. CaptionRenderer (unmodified) reads local frame time, so
 * this keeps captions perfectly in sync with the cut video without touching
 * the existing renderer.
 */
export const buildSceneCaptionTrack = ({
  sceneId,
  transcript,
  keptRanges,
  sceneOutputStartMs,
  sceneOutputEndMs,
  fps,
}: {
  sceneId: string;
  transcript: TranscriptAnalysis;
  keptRanges: KeptRange[];
  sceneOutputStartMs: number;
  sceneOutputEndMs: number;
  fps: number;
}): CaptionTrack => {
  const segments: CaptionSegment[] = [];

  for (const segment of transcript.track.segments) {
    const words: CaptionWord[] = [];
    for (const word of segment.words) {
      const outputStart = mapOriginalMsToOutputMs(word.startMs, keptRanges);
      const outputEnd = mapOriginalMsToOutputMs(word.endMs, keptRanges);
      if (outputStart === null || outputEnd === null) continue;
      if (outputStart < sceneOutputStartMs || outputStart >= sceneOutputEndMs)
        continue;
      words.push({
        ...word,
        startMs: outputStart - sceneOutputStartMs,
        endMs: Math.max(
          outputEnd - sceneOutputStartMs,
          outputStart - sceneOutputStartMs + 1,
        ),
      });
    }
    if (words.length > 0) {
      segments.push({
        id: `${segment.id}-${sceneId}`,
        startMs: words[0].startMs,
        endMs: words[words.length - 1].endMs,
        words,
      });
    }
  }

  return {
    id: `captions-${sceneId}`,
    fps,
    segments,
    source: transcript.track.source,
  };
};

/** Real matched footage → a video/image layer. No match → an explicit, clearly-labeled placeholder (never a fabricated asset). */
export const buildBrollLayer = (
  opportunity: BrollOpportunity,
  startFrame: number,
  durationInFrames: number,
  zIndex: number,
): Layer => {
  if (opportunity.matchedAssetPath) {
    const relativeSrc = opportunity.matchedAssetPath.replace(/^public\//, "");
    const isVideo = /\.(mp4|mov|webm)$/i.test(opportunity.matchedAssetPath);
    return {
      id: `broll-${opportunity.id}`,
      content: isVideo
        ? { type: "video", src: relativeSrc, fit: "cover", muted: true }
        : { type: "image", src: relativeSrc, fit: "cover" },
      animation: {
        entrance: { name: "fadeIn", durationInFrames: 10 },
        exit: { name: "fadeOut", durationInFrames: 10 },
      },
      startFrame,
      durationInFrames,
      zIndex,
    };
  }

  return {
    id: `broll-placeholder-${opportunity.id}`,
    content: {
      type: "group",
      children: [
        {
          id: `${opportunity.id}-bg`,
          content: { type: "solidBackground", color: "#1a1a1a" },
        },
        {
          id: `${opportunity.id}-label`,
          content: {
            type: "text",
            text: `B-ROLL NEEDED:\n${opportunity.subject}`,
            preset: "documentary",
            style: { color: "#ff6b6b", textAlign: "center" },
          },
        },
      ],
    },
    animation: {
      entrance: { name: "fadeIn", durationInFrames: 10 },
      exit: { name: "fadeOut", durationInFrames: 10 },
    },
    startFrame,
    durationInFrames,
    zIndex,
  };
};

/** Statistic graphics get a real kinetic number reveal; every other kind gets a generic, still-real information card. */
export const buildGraphicLayer = (
  opportunity: GraphicOpportunity,
  startFrame: number,
  durationInFrames: number,
  zIndex: number,
): Layer => {
  if (opportunity.kind === "statistic") {
    const value = String(opportunity.content.value ?? "");
    const caption = String(opportunity.content.caption ?? "");
    return {
      id: `graphic-${opportunity.id}`,
      content: {
        type: "group",
        children: [
          {
            id: `${opportunity.id}-value`,
            content: {
              type: "text",
              text: value,
              preset: "highEnergy",
              animation: TEXT_ANIMATION_PRESETS.kineticPop,
            },
            transform: { yPct: -6 },
          },
          {
            id: `${opportunity.id}-caption`,
            content: {
              type: "text",
              text: caption,
              preset: "minimal",
              style: { fontSizePx: 28, color: "#ffffff", textAlign: "center" },
            },
            transform: { yPct: 10 },
          },
        ],
      },
      animation: {
        entrance: {
          name: "popIn",
          durationInFrames: 14,
          easing: { kind: "spring", preset: "bouncy" },
        },
        exit: { name: "fadeOut", durationInFrames: 10 },
      },
      startFrame,
      durationInFrames,
      zIndex,
    };
  }

  const primaryText =
    Object.values(opportunity.content).map(String).join(" — ") ||
    opportunity.reason;
  return {
    id: `graphic-${opportunity.id}`,
    content: {
      type: "text",
      text: primaryText,
      preset: "podcast",
      style: { fontSizePx: 32 },
    },
    animation: {
      entrance: { name: "slideInUp", durationInFrames: 12 },
      exit: { name: "fadeOut", durationInFrames: 10 },
    },
    startFrame,
    durationInFrames,
    zIndex,
  };
};
