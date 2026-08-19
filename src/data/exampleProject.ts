import { sampleHinglishTranscript } from "../captions/sampleHinglishTranscript";
import { ASPECT_RATIOS } from "../compositions/aspectRatios";
import type { AspectRatioName } from "../compositions/aspectRatios";
import { EFFECT_PRESETS } from "../presets/effectPresets";
import { TEXT_ANIMATION_PRESETS } from "../presets/textAnimationPresets";
import { TRANSITION_PRESETS } from "../presets/transitionPresets";
import type { Layer, VideoProject } from "../types";

export interface ExampleProjectOptions {
  title: string;
  subtitle: string;
  brandColorPrimary: string;
  brandColorSecondary: string;
  aspect: AspectRatioName;
}

export const DEFAULT_EXAMPLE_PROJECT_OPTIONS: ExampleProjectOptions = {
  title: "Your Brand Story",
  subtitle: "Made with the Remotion editing system",
  brandColorPrimary: "#7f5af0",
  brandColorSecondary: "#2cb67d",
  aspect: "youtube",
};

/**
 * Builds a full multi-scene demo VideoProject exercising layers, motion
 * graphics, transitions, effects, captions and audio plumbing end-to-end.
 * Parameterized so Studio props (see Root.tsx) can drive real visual changes.
 */
export const createExampleProject = (
  opts: ExampleProjectOptions = DEFAULT_EXAMPLE_PROJECT_OPTIONS,
): VideoProject => {
  const { brandColorPrimary, brandColorSecondary, title, subtitle } = opts;
  const { width, height } = ASPECT_RATIOS[opts.aspect];
  const fps = 30;

  const introLayers: Layer[] = [
    {
      id: "intro-bg",
      content: {
        type: "gradientBackground",
        colors: [brandColorPrimary, brandColorSecondary],
        angleDeg: 135,
        animate: true,
      },
      effects: [...EFFECT_PRESETS.dreamyGlow],
    },
    {
      id: "intro-mark",
      content: {
        type: "svg",
        path: "M10,52 L38,80 L92,18",
        viewBox: "0 0 100 100",
        stroke: "#ffffff",
        strokeWidth: 10,
        animateDraw: true,
      },
      transform: { yPct: -26, scale: 0.9 },
      animation: {
        entrance: {
          name: "spinIn",
          durationInFrames: 26,
          easing: { kind: "spring", preset: "bouncy" },
        },
      },
      zIndex: 5,
    },
    {
      id: "intro-title",
      content: {
        type: "text",
        text: title,
        preset: "highEnergy",
        animation: TEXT_ANIMATION_PRESETS.kineticPop,
        widthPct: 80,
      },
      transform: { yPct: 6 },
      zIndex: 10,
    },
    {
      id: "intro-subtitle",
      content: {
        type: "text",
        text: subtitle,
        preset: "minimal",
        style: { color: "#ffffff" },
        animation: { ...TEXT_ANIMATION_PRESETS.fadeUpWords, delayFrames: 22 },
        widthPct: 70,
      },
      transform: { yPct: 20 },
      zIndex: 10,
    },
  ];

  const motionLayers: Layer[] = [
    {
      id: "motion-bg",
      content: { type: "solidBackground", color: "#0b0b12" },
    },
    {
      id: "motion-star",
      content: {
        type: "shape",
        shape: "star",
        fill: brandColorSecondary,
        widthPx: 140,
        heightPx: 140,
        points: 6,
      },
      transform: { xPct: -28, yPct: -18 },
      animation: {
        entrance: {
          name: "popIn",
          durationInFrames: 18,
          easing: { kind: "spring", preset: "bouncy" },
        },
        loop: { name: "rotateLoop", speedHz: 0.12 },
      },
    },
    {
      id: "motion-circle",
      content: {
        type: "shape",
        shape: "circle",
        fill: "none",
        stroke: brandColorPrimary,
        strokeWidth: 6,
        widthPx: 220,
        heightPx: 220,
      },
      transform: { xPct: 30, yPct: 14 },
      animation: {
        entrance: { name: "zoomIn", durationInFrames: 20, delayFrames: 6 },
        loop: { name: "float", amplitude: 16, speedHz: 0.3 },
      },
    },
    {
      id: "motion-polygon",
      content: {
        type: "shape",
        shape: "polygon",
        fill: brandColorPrimary,
        widthPx: 90,
        heightPx: 90,
        points: 5,
      },
      transform: { xPct: -8, yPct: 26 },
      animation: {
        entrance: { name: "slideInUp", durationInFrames: 20, delayFrames: 12 },
        loop: { name: "sway", amplitude: 12, speedHz: 0.4 },
      },
    },
    {
      id: "motion-headline",
      content: {
        type: "text",
        text: "Built for kinetic motion graphics",
        preset: "modern",
        animation: TEXT_ANIMATION_PRESETS.charWave,
        widthPct: 76,
      },
      transform: { yPct: -2 },
      effects: [{ name: "cameraShake", amplitudePx: 3, speed: 0.5 }],
      zIndex: 10,
    },
  ];

  const captionsLayers: Layer[] = [
    {
      id: "captions-bg",
      content: {
        type: "gradientBackground",
        colors: ["#111018", "#1c1630"],
        angleDeg: 160,
      },
      effects: [
        { name: "filmGrain", intensity: 0.2 },
        { name: "vignette", intensity: 0.5 },
      ],
    },
    {
      id: "captions-label",
      content: {
        type: "text",
        text: "Auto captions — English + Hinglish",
        preset: "podcast",
        style: { fontSizePx: 34 },
        animation: {
          unit: "word",
          style: "fadeIn",
          unitDurationInFrames: 12,
          staggerFrames: 2,
        },
      },
      transform: { yPct: -34 },
    },
    {
      id: "captions-track",
      content: {
        type: "captions",
        captionTrackId: sampleHinglishTranscript.id,
        style: {
          preset: "instagramReels",
          mode: "karaoke",
          position: "center",
        },
      },
      zIndex: 10,
    },
  ];

  const outroLayers: Layer[] = [
    {
      id: "outro-bg",
      content: {
        type: "gradientBackground",
        colors: [brandColorSecondary, brandColorPrimary],
        angleDeg: 200,
      },
    },
    {
      id: "outro-title",
      content: {
        type: "text",
        text: "Thanks for watching",
        preset: "luxury",
        animation: {
          unit: "line",
          style: "blurIn",
          unitDurationInFrames: 26,
          staggerFrames: 0,
        },
      },
      animation: { loop: { name: "breathe", amplitude: 1, speedHz: 0.25 } },
    },
  ];

  return {
    id: "example-project",
    title,
    fps,
    width,
    height,
    scenes: [
      {
        id: "scene-intro",
        name: "Intro",
        durationInFrames: 150,
        layers: introLayers,
      },
      {
        id: "scene-motion",
        name: "Motion Graphics",
        durationInFrames: 150,
        layers: motionLayers,
      },
      {
        id: "scene-captions",
        name: "Captions",
        durationInFrames: 330,
        layers: captionsLayers,
      },
      {
        id: "scene-outro",
        name: "Outro",
        durationInFrames: 120,
        layers: outroLayers,
      },
    ],
    sceneTransitions: [
      TRANSITION_PRESETS.cinematicZoom,
      TRANSITION_PRESETS.whipZoom,
      TRANSITION_PRESETS.glitchCut,
    ],
    captionTracks: [sampleHinglishTranscript],
  };
};
