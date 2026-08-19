import { ASPECT_RATIOS } from "../../compositions/aspectRatios";
import type {
  AudioClipConfig,
  CaptionTrack,
  Layer,
  Scene,
  TransitionConfig,
  VideoProject,
} from "../../types";
import type { EditDecisionPlan } from "../types/plan";
import {
  buildBrollLayer,
  buildGraphicLayer,
  buildSceneCaptionTrack,
  buildVideoLayersForKeptRange,
} from "./layerBuilders";
import type { ScaleWindow } from "./layerBuilders";
import {
  buildKeptRanges,
  mapOriginalMsToOutputMs,
  msToFrames,
} from "./timeMapping";

const CAPTIONS_Z_INDEX = 20;
const GRAPHICS_Z_INDEX = 15;
const BROLL_Z_INDEX = 10;
const VIDEO_Z_INDEX = 0;
const HARD_CUT_TRANSITION: TransitionConfig = {
  name: "none",
  durationInFrames: 2,
};
const MUSIC_FADE_DEFAULT_FRAMES = 15;

/**
 * The Timeline Compiler (Phase 4) — the one place an EditDecisionPlan
 * becomes a VideoProject. Every piece of output here is built exclusively
 * from existing primitives (Scene/Layer/transform/animation/EffectStack/
 * captions/audio) — this file contains no new rendering logic, only
 * translation + the ripple-edit time math in timeMapping.ts.
 */
export const compileEditDecisionPlanToVideoProject = (
  plan: EditDecisionPlan,
): VideoProject => {
  const fps = plan.transcript?.track.fps ?? 30;
  const { width, height } = ASPECT_RATIOS[plan.aspect];
  const sourceSrc = plan.sourceMedia?.src;

  const totalOriginalDurationMs = plan.sourceMedia
    ? plan.sourceMedia.durationInSeconds * 1000
    : (plan.scenes[plan.scenes.length - 1]?.endMs ?? 0);

  const keptRanges = buildKeptRanges(totalOriginalDurationMs, plan.cuts);
  const compiledCaptionTracks: CaptionTrack[] = [];

  const scenes: Scene[] = [];
  let sceneOutputCursor = 0;

  for (const scenePlan of plan.scenes) {
    const sceneKeptRanges = keptRanges
      .map((r) => ({
        originalStartMs: Math.max(r.originalStartMs, scenePlan.startMs),
        originalEndMs: Math.min(r.originalEndMs, scenePlan.endMs),
      }))
      .filter((r) => r.originalEndMs > r.originalStartMs);

    const sceneDurationMs = sceneKeptRanges.reduce(
      (sum, r) => sum + (r.originalEndMs - r.originalStartMs),
      0,
    );
    const sceneDurationInFrames = Math.max(1, msToFrames(sceneDurationMs, fps));
    const sceneOutputStartMs = sceneOutputCursor;
    const sceneOutputEndMs = sceneOutputCursor + sceneDurationMs;

    const layers: Layer[] = [];

    if (sourceSrc) {
      const cameraWindows: ScaleWindow[] = scenePlan.cameraMoves.map((cm) => ({
        startMs: cm.startMs,
        endMs: cm.endMs,
        scalePercent: cm.scalePercent,
      }));
      const sceneEffects = plan.effects
        .filter((e) => e.sceneId === scenePlan.id)
        .map((e) => e.effect);

      let localFrame = 0;
      for (const range of sceneKeptRanges) {
        const { layers: videoLayers, nextLocalFrame } =
          buildVideoLayersForKeptRange({
            range,
            cameraMoves: cameraWindows,
            fps,
            src: sourceSrc,
            effects: sceneEffects,
            startingLocalFrame: localFrame,
            zIndex: VIDEO_Z_INDEX,
          });
        layers.push(...videoLayers);
        localFrame = nextLocalFrame;
      }
    }

    if (plan.transcript) {
      const sceneTrack = buildSceneCaptionTrack({
        sceneId: scenePlan.id,
        transcript: plan.transcript,
        keptRanges,
        sceneOutputStartMs,
        sceneOutputEndMs,
        fps,
      });
      if (sceneTrack.segments.length > 0) {
        for (const segment of sceneTrack.segments) {
          for (const word of segment.words) {
            if (plan.captions.emphasisWords.includes(word.text))
              word.emphasis = true;
          }
        }
        compiledCaptionTracks.push(sceneTrack);
        layers.push({
          id: `captions-layer-${scenePlan.id}`,
          content: {
            type: "captions",
            captionTrackId: sceneTrack.id,
            style: plan.captions.style,
          },
          zIndex: CAPTIONS_Z_INDEX,
        });
      }
    }

    for (const opportunity of scenePlan.broll) {
      const outputStart = mapOriginalMsToOutputMs(
        opportunity.startMs,
        keptRanges,
      );
      const outputEnd = mapOriginalMsToOutputMs(opportunity.endMs, keptRanges);
      if (outputStart === null || outputEnd === null) continue;
      const startFrame = msToFrames(
        Math.max(0, outputStart - sceneOutputStartMs),
        fps,
      );
      const durationInFrames = Math.max(
        1,
        msToFrames(outputEnd - outputStart, fps),
      );
      layers.push(
        buildBrollLayer(
          opportunity,
          startFrame,
          durationInFrames,
          BROLL_Z_INDEX,
        ),
      );
    }

    for (const graphic of scenePlan.graphics) {
      const outputStart = mapOriginalMsToOutputMs(graphic.startMs, keptRanges);
      const outputEnd = mapOriginalMsToOutputMs(graphic.endMs, keptRanges);
      if (outputStart === null || outputEnd === null) continue;
      const startFrame = msToFrames(
        Math.max(0, outputStart - sceneOutputStartMs),
        fps,
      );
      const durationInFrames = Math.max(
        1,
        msToFrames(outputEnd - outputStart, fps),
      );
      layers.push(
        buildGraphicLayer(
          graphic,
          startFrame,
          durationInFrames,
          GRAPHICS_Z_INDEX,
        ),
      );
    }

    scenes.push({
      id: scenePlan.id,
      name: scenePlan.name,
      durationInFrames: sceneDurationInFrames,
      // Falls back to a plain background only when there's no source video to fill the frame
      // (e.g. compiling a plan before footage is attached) — never hides a missing video layer silently.
      background: sourceSrc
        ? undefined
        : { type: "gradientBackground", colors: ["#141420", "#1f1a30"] },
      layers,
    });
    sceneOutputCursor = sceneOutputEndMs;
  }

  // One transition entry per boundary, always — a "null" decision compiles to an explicit
  // hard-cut transition (`none`) rather than being omitted, so indices stay aligned.
  const sceneTransitions: TransitionConfig[] = scenes
    .slice(0, -1)
    .map((_, index) => {
      const decision = plan.transitions.find(
        (t) => t.atSceneBoundaryIndex === index,
      );
      return decision?.transition ?? HARD_CUT_TRANSITION;
    });

  const audioTracks: AudioClipConfig[] = [];
  const fadeIn = plan.audio.find((a) => a.type === "fadeIn");
  const fadeOut = plan.audio.find((a) => a.type === "fadeOut");

  if (plan.voiceoverSrc) {
    audioTracks.push({
      id: "voiceover",
      src: plan.voiceoverSrc,
      role: "voiceover",
      volume: 1,
      duckOthers: true,
      duckAmount: 0.6,
    });
  }

  if (plan.musicSrc) {
    audioTracks.push({
      id: "music",
      src: plan.musicSrc,
      role: "music",
      // Conservative default under dialogue when there's no separate voiceover clip to duck against
      // (dialogue embedded in the source video's own audio track can't drive dynamic ducking —
      // see the doc comment on EditDecisionPlan.voiceoverSrc for how to enable real ducking).
      volume: plan.voiceoverSrc ? 0.6 : 0.25 * plan.style.musicIntensity,
      fadeInFrames: fadeIn?.durationMs
        ? msToFrames(fadeIn.durationMs, fps)
        : MUSIC_FADE_DEFAULT_FRAMES,
      fadeOutFrames: fadeOut?.durationMs
        ? msToFrames(fadeOut.durationMs, fps)
        : MUSIC_FADE_DEFAULT_FRAMES,
      loop: true,
    });
  }

  return {
    id: `compiled-${Date.now()}`,
    title: plan.projectIntent,
    fps,
    width,
    height,
    scenes,
    sceneTransitions,
    audioTracks: audioTracks.length > 0 ? audioTracks : undefined,
    captionTracks:
      compiledCaptionTracks.length > 0 ? compiledCaptionTracks : undefined,
  };
};
