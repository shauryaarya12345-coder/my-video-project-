import { CAPTION_PRESETS } from "../captions/presets";
import { sampleHinglishTranscript } from "../captions/sampleHinglishTranscript";
import type { VideoProject } from "../types";

/**
 * Self-contained local demo project — proves the rendering engine and AI
 * Editor's building blocks work end-to-end with ZERO external downloads:
 * no third-party video/audio/fonts required (Google Fonts still load over
 * the network the first time — see src/text/fonts.ts — but every asset a
 * *user* needs to supply is either absent-by-design or optional, per
 * src/assets/manifest.ts's DEMO_PROJECT_MANIFEST).
 *
 * Because there's no real footage or voiceover to cut, this demo shows the
 * same building blocks the AI Editor's decisions compile down to — cuts
 * (scene boundaries), transitions, punch-in-style camera movement, graphics,
 * effects, and Hinglish captions — hand-authored rather than AI-decided.
 * The AI Editor pipeline itself (src/intelligence/) is exercised separately
 * and for real by scripts/demo-ai-edit.ts against synthetic transcript data.
 *
 * Run `npx tsx scripts/probe-media.ts <file>` and `npm run ai-edit-demo` to
 * see the intelligence layer's real, non-fabricated output.
 */

const FPS = 30;
const HOOK_DURATION = 90; // 3s
const BROLL_DURATION = 100;
const PUNCHIN_DURATION = 90;
const CAPTIONS_DURATION = 320; // covers the full sampleHinglishTranscript with room to spare

export const demoProject: VideoProject = {
  id: "local-demo",
  title: "Local Demo — zero external downloads",
  fps: FPS,
  width: 1080,
  height: 1920,
  captionTracks: [sampleHinglishTranscript],
  sceneTransitions: [
    { name: "fade", durationInFrames: 18 },
    { name: "slide", direction: "left", durationInFrames: 18 },
    { name: "glitch", durationInFrames: 14, intensity: 0.6 },
  ],
  scenes: [
    // Scene 1 — the "hook": kinetic text entrance + an animated gradient background,
    // exactly what the AI Editor's `generateGraphicsDecisions`/typography rules produce
    // for an opening line, just hand-picked here instead of AI-decided.
    {
      id: "scene-hook",
      name: "Hook",
      durationInFrames: HOOK_DURATION,
      layers: [
        {
          id: "hook-bg",
          content: {
            type: "gradientBackground",
            colors: ["#0f0c29", "#302b63", "#24243e"],
            angleDeg: 135,
            kind: "linear",
            animate: true,
          },
          zIndex: 0,
        },
        {
          id: "hook-text",
          content: {
            type: "text",
            text: "STOP SCROLLING",
            preset: "highEnergy",
            animation: {
              unit: "word",
              style: "kineticPop",
              unitDurationInFrames: 14,
              staggerFrames: 6,
              easing: { kind: "spring", preset: "wobbly" },
            },
            widthPct: 80,
          },
          animation: { entrance: { name: "zoomIn", durationInFrames: 12 } },
          startFrame: 4,
          zIndex: 10,
        },
      ],
    },
    // Scene 2 — b-roll intelligence gap, made explicit rather than faked. The real
    // src/intelligence/decisions/broll.ts reads public/assets/broll/ for actual files
    // and only ever proposes a clip that's really there; this card is what the demo
    // shows in its place since that folder is empty by default.
    {
      id: "scene-broll",
      name: "B-roll placeholder",
      durationInFrames: BROLL_DURATION,
      background: { type: "solidBackground", color: "#111318" },
      layers: [
        {
          id: "broll-frame",
          content: {
            type: "shape",
            shape: "rect",
            fill: "rgba(255,255,255,0.04)",
            stroke: "#3a3f4b",
            strokeWidth: 2,
            widthPx: 860,
            heightPx: 860,
            cornerRadius: 24,
          },
          animation: { entrance: { name: "fadeIn", durationInFrames: 14 } },
          zIndex: 1,
        },
        {
          id: "broll-label",
          content: {
            type: "text",
            text: "B-ROLL PLACEHOLDER",
            preset: "modern",
            style: { color: "#9aa3b2" },
          },
          animation: { entrance: { name: "fadeIn", durationInFrames: 14 } },
          zIndex: 2,
        },
        {
          id: "broll-caption",
          content: {
            type: "text",
            text: "public/assets/broll/ is empty — add real clips and\nsrc/intelligence/decisions/broll.ts will pick them up.",
            preset: "minimal",
            style: { fontSizePx: 26, color: "#5a6272" },
          },
          transform: { yPct: 32 },
          animation: { entrance: { name: "fadeIn", durationInFrames: 20 } },
          zIndex: 2,
        },
      ],
    },
    // Scene 3 — punch-in / camera-movement style graphics, backed by the same
    // cameraShake + zoomPulse effect primitives the AI Editor's camera decisions use.
    {
      id: "scene-punchin",
      name: "Punch-in demo",
      durationInFrames: PUNCHIN_DURATION,
      background: { type: "solidBackground", color: "#0a0a0f" },
      layers: [
        {
          id: "punchin-text",
          content: {
            type: "text",
            text: "Automatic punch-ins\n& camera movement",
            preset: "cinematic",
            style: { textAlign: "center", fontSizePx: 68 },
            widthPct: 82,
          },
          effects: [
            { name: "zoomPulse", amount: 0.06, speed: 0.5 },
            { name: "cameraShake", amplitudePx: 2, speed: 0.8 },
          ],
          animation: { entrance: { name: "popIn", durationInFrames: 14 } },
          zIndex: 5,
        },
      ],
    },
    // Scene 4 — Hinglish captions + a full effects stack (color grade, vignette, grain),
    // proving the caption renderer and effects library both run with no network dependency.
    {
      id: "scene-captions",
      name: "Hinglish captions + effects stack",
      durationInFrames: CAPTIONS_DURATION,
      layers: [
        {
          id: "captions-bg",
          content: {
            type: "gradientBackground",
            colors: ["#1a1a2e", "#16213e"],
            angleDeg: 200,
            kind: "linear",
          },
          effects: [
            { name: "colorGrade", brightness: 1.02, contrast: 1.08, saturation: 1.05 },
            { name: "vignette", color: "#000000", spread: 0.28, intensity: 0.5 },
            { name: "filmGrain", intensity: 0.12 },
          ],
          zIndex: 0,
        },
        {
          id: "captions-layer",
          content: {
            type: "captions",
            captionTrackId: sampleHinglishTranscript.id,
            style: { ...CAPTION_PRESETS.highEnergyCreator },
          },
          zIndex: 10,
        },
      ],
    },
  ],
};
