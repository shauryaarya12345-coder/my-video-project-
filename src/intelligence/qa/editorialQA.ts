import { existsSync } from "node:fs";
import { join } from "node:path";
import { ASPECT_RATIOS } from "../../compositions/aspectRatios";
import { resolveCaptionStyle } from "../../captions/presets";
import type { Layer, Scene, VideoProject } from "../../types";
import { MAX_STACKED_EFFECTS_PER_LAYER, PUNCH_IN_MAX_SCALE } from "../rules";
import type { EditDecisionPlan } from "../types/plan";
import type { EditorialQA, EditorialQAIssue } from "../types/qa";

const MIN_READABLE_FONT_PX = 24;
const MAX_SAFE_CHARS_PER_LINE = 55;
const FULL_BLEED_TYPES = new Set([
  "video",
  "image",
  "gradientBackground",
  "solidBackground",
]);

const isLocalAsset = (src: string) =>
  !src.startsWith("http") && !src.startsWith("data:");

const layerOverlaps = (a: Layer, b: Layer): boolean => {
  const aStart = a.startFrame ?? 0;
  const aEnd = aStart + (a.durationInFrames ?? Number.MAX_SAFE_INTEGER);
  const bStart = b.startFrame ?? 0;
  const bEnd = bStart + (b.durationInFrames ?? Number.MAX_SAFE_INTEGER);
  return aStart < bEnd && bStart < aEnd;
};

const checkAssetPaths = (
  layer: Layer,
  sceneId: string,
  publicDir: string,
  issues: EditorialQAIssue[],
) => {
  const c = layer.content;
  const src =
    c.type === "image" || c.type === "video"
      ? c.src
      : c.type === "svg"
        ? c.src
        : undefined;
  if (!src || !isLocalAsset(src)) return;
  if (!existsSync(join(publicDir, src))) {
    issues.push({
      severity: "error",
      code: "missing-asset",
      message: `Layer "${layer.id}" in scene "${sceneId}" references "${src}", which does not exist under ${publicDir}/.`,
      location: `${sceneId}/${layer.id}`,
      autoFixed: false,
    });
  }
};

const checkLayer = (
  layer: Layer,
  scene: Scene,
  publicDir: string,
  warnings: EditorialQAIssue[],
  errors: EditorialQAIssue[],
) => {
  const start = layer.startFrame ?? 0;
  const duration = layer.durationInFrames ?? scene.durationInFrames - start;

  if (start < 0 || duration <= 0) {
    errors.push({
      severity: "error",
      code: "invalid-timestamp",
      message: `Layer "${layer.id}" in scene "${scene.id}" has an invalid timestamp (start ${start}, duration ${duration}).`,
      location: `${scene.id}/${layer.id}`,
      autoFixed: false,
    });
  } else if (start + duration > scene.durationInFrames) {
    warnings.push({
      severity: "warning",
      code: "layer-overflows-scene",
      message: `Layer "${layer.id}" extends ${start + duration - scene.durationInFrames} frames past the end of scene "${scene.id}".`,
      location: `${scene.id}/${layer.id}`,
      autoFixed: false,
    });
  }

  if (
    layer.transform?.xPct !== undefined &&
    Math.abs(layer.transform.xPct) > 45
  ) {
    warnings.push({
      severity: "warning",
      code: "unsafe-placement",
      message: `Layer "${layer.id}" is positioned ${layer.transform.xPct}% off-center horizontally and may render partly off-frame.`,
      location: `${scene.id}/${layer.id}`,
      autoFixed: false,
    });
  }
  if (
    layer.transform?.yPct !== undefined &&
    Math.abs(layer.transform.yPct) > 45
  ) {
    warnings.push({
      severity: "warning",
      code: "unsafe-placement",
      message: `Layer "${layer.id}" is positioned ${layer.transform.yPct}% off-center vertically and may render partly off-frame.`,
      location: `${scene.id}/${layer.id}`,
      autoFixed: false,
    });
  }

  if (layer.content.type === "captions") {
    const resolved = resolveCaptionStyle(layer.content.style);
    if (resolved.fontSizePx < MIN_READABLE_FONT_PX) {
      warnings.push({
        severity: "warning",
        code: "captions-too-small",
        message: `Captions in "${layer.id}" use ${resolved.fontSizePx}px, below the ${MIN_READABLE_FONT_PX}px readability floor.`,
        location: `${scene.id}/${layer.id}`,
        autoFixed: false,
      });
    }
    if (resolved.maxCharsPerLine > MAX_SAFE_CHARS_PER_LINE) {
      warnings.push({
        severity: "warning",
        code: "caption-line-overflow-risk",
        message: `Captions in "${layer.id}" allow ${resolved.maxCharsPerLine} chars/line (> ${MAX_SAFE_CHARS_PER_LINE}) — risks overflowing the safe area at this font size.`,
        location: `${scene.id}/${layer.id}`,
        autoFixed: true,
      });
      layer.content.style = {
        ...layer.content.style,
        maxCharsPerLine: MAX_SAFE_CHARS_PER_LINE,
      };
    }
  }

  if (layer.effects && layer.effects.length > MAX_STACKED_EFFECTS_PER_LAYER) {
    warnings.push({
      severity: "warning",
      code: "excessive-effect-stacking",
      message: `Layer "${layer.id}" stacks ${layer.effects.length} effects (> ${MAX_STACKED_EFFECTS_PER_LAYER}) — trimmed to the highest-priority ones.`,
      location: `${scene.id}/${layer.id}`,
      autoFixed: true,
    });
    layer.effects = layer.effects.slice(0, MAX_STACKED_EFFECTS_PER_LAYER);
  }

  checkAssetPaths(layer, scene.id, publicDir, errors);

  if (layer.content.type === "group") {
    for (const child of layer.content.children)
      checkLayer(child, scene, publicDir, warnings, errors);
  }
};

/**
 * Phase 10 — deterministic pre-render QA over a compiled VideoProject
 * (matching the spec's checklist: overlapping layers, invalid timestamps,
 * caption overflow, unsafe placement, excessive effects/transitions, audio
 * clipping, unreadable captions, missing assets, unsupported aspect ratio,
 * excessive camera movement). Auto-correctable problems ARE corrected on a
 * cloned project; everything else is reported for a human/Claude to decide on.
 */
export const runEditorialQA = (
  project: VideoProject,
  options: { plan?: EditDecisionPlan; publicDir?: string } = {},
): { qa: EditorialQA; fixedProject: VideoProject } => {
  const publicDir = options.publicDir ?? "public";
  const fixedProject: VideoProject = JSON.parse(JSON.stringify(project));
  const warnings: EditorialQAIssue[] = [];
  const errors: EditorialQAIssue[] = [];
  const recommendations: string[] = [];

  const knownAspect = Object.values(ASPECT_RATIOS).some(
    (a) => a.width === fixedProject.width && a.height === fixedProject.height,
  );
  if (!knownAspect) {
    warnings.push({
      severity: "warning",
      code: "unsupported-aspect-ratio",
      message: `${fixedProject.width}x${fixedProject.height} doesn't match any registered aspect-ratio preset (16:9/9:16/1:1/4:5).`,
      autoFixed: false,
    });
  }

  for (const scene of fixedProject.scenes) {
    const sorted = [...scene.layers].sort(
      (a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0),
    );
    for (let i = 0; i < sorted.length; i += 1) {
      checkLayer(sorted[i], scene, publicDir, warnings, errors);
      for (let j = i + 1; j < sorted.length; j += 1) {
        const a = sorted[i];
        const b = sorted[j];
        if (
          (a.zIndex ?? 0) === (b.zIndex ?? 0) &&
          FULL_BLEED_TYPES.has(a.content.type) &&
          FULL_BLEED_TYPES.has(b.content.type) &&
          layerOverlaps(a, b)
        ) {
          warnings.push({
            severity: "warning",
            code: "overlapping-layers",
            message: `Layers "${a.id}" and "${b.id}" in scene "${scene.id}" are both full-bleed at the same zIndex and overlap in time.`,
            location: scene.id,
            autoFixed: false,
          });
        }
      }
    }

    for (const clip of scene.audio ?? []) {
      if (clip.volume !== undefined && clip.volume > 1) {
        warnings.push({
          severity: "warning",
          code: "audio-volume-above-unity",
          message: `Audio clip "${clip.id}" in scene "${scene.id}" has volume ${clip.volume} (> 1.0) — risks clipping.`,
          location: scene.id,
          autoFixed: true,
        });
        clip.volume = 1;
      }
    }
  }

  for (const clip of fixedProject.audioTracks ?? []) {
    if (clip.volume !== undefined && clip.volume > 1) {
      warnings.push({
        severity: "warning",
        code: "audio-volume-above-unity",
        message: `Audio track "${clip.id}" has volume ${clip.volume} (> 1.0) — risks clipping.`,
        autoFixed: true,
      });
      clip.volume = 1;
    }
  }

  if (options.plan) {
    for (const scene of options.plan.scenes) {
      for (const move of scene.cameraMoves) {
        if (move.scalePercent > PUNCH_IN_MAX_SCALE) {
          warnings.push({
            severity: "warning",
            code: "excessive-camera-movement",
            message: `A camera move in scene "${scene.id}" requests ${move.scalePercent}% scale, above the ${PUNCH_IN_MAX_SCALE}% ceiling.`,
            location: scene.id,
            autoFixed: false,
          });
        }
      }
    }
  }

  if (recommendations.length === 0 && warnings.length > 3) {
    recommendations.push(
      "Multiple warnings were raised — review them before rendering a final export.",
    );
  }

  return {
    qa: { passed: errors.length === 0, warnings, errors, recommendations },
    fixedProject,
  };
};
