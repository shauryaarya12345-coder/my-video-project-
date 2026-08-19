import type { VideoProject } from "../types";

/**
 * Horror edit of the user-supplied "zombie walking in a puddle" clip
 * (public/source/zombie-walking-in-puddle.mp4 — 21.167s, 1920x1080, 30fps,
 * NO audio track — confirmed via `analyzeMedia`, see scripts/probe-media.ts).
 * Because the source is silent b-roll with no dialogue, this is a hand-authored
 * motion-graphics/effects edit (not the transcript-driven AI Editor pipeline),
 * built entirely from existing engine primitives: EffectStack (color grade,
 * vignette, grain, camera shake, glitch/RGB-split burst), the new "horror"
 * typography preset (Nosifer + blood-drip shadow, see src/text/presets.ts),
 * and kinetic word-by-word text reveal.
 *
 * AUDIO: no horror SFX/music track is wired in. Network access to
 * royalty-free audio libraries (Mixkit) is blocked by this sandbox's egress
 * policy, and no audio file was supplied — see the comment block at the
 * bottom of this file for the exact AudioClipConfig to add once you drop a
 * track into public/audio/.
 */

const FPS = 30;
const TOTAL_DURATION_IN_FRAMES = 635; // 21.167s source clip, rounded to whole frames at 30fps
const TEXT_START_FRAME = 420; // ~14s in — let dread build before the reveal
const TEXT_DURATION_IN_FRAMES = TOTAL_DURATION_IN_FRAMES - TEXT_START_FRAME; // holds through the end
const CLIMAX_START_FRAME = 520; // ~17.3s — glitch/RGB-split kicks in as the text is already on screen

export const zombiePuddleHorrorEdit: VideoProject = {
  id: "zombie-puddle-horror-edit",
  title: "The world is ending",
  fps: FPS,
  width: 1920,
  height: 1080,
  scenes: [
    {
      id: "scene-zombie",
      name: "Zombie in the puddle",
      durationInFrames: TOTAL_DURATION_IN_FRAMES,
      layers: [
        {
          id: "zombie-footage",
          content: {
            type: "video",
            src: "source/zombie-walking-in-puddle.mp4",
            fit: "cover",
          },
          // Slight overscale so the continuous camera-shake translation never reveals a frame edge.
          transform: { scale: 1.06 },
          effects: [
            {
              name: "colorGrade",
              brightness: 0.82,
              contrast: 1.28,
              saturation: 0.32,
              hueRotateDeg: -8,
              temperature: -0.45,
            },
            {
              name: "vignette",
              color: "#000000",
              spread: 0.32,
              intensity: 0.78,
            },
            { name: "filmGrain", intensity: 0.28, monochrome: true },
            { name: "cameraShake", amplitudePx: 5, speed: 0.6, rotation: true },
            {
              name: "glitch",
              intensity: 0.6,
              frequency: 0.35,
              startFrame: CLIMAX_START_FRAME,
              endFrame: TOTAL_DURATION_IN_FRAMES,
            },
            {
              name: "rgbSplit",
              offsetPx: 3,
              angleDeg: 20,
              startFrame: CLIMAX_START_FRAME,
              endFrame: TOTAL_DURATION_IN_FRAMES,
            },
          ],
          startFrame: 0,
          durationInFrames: TOTAL_DURATION_IN_FRAMES,
          zIndex: 0,
        },
        {
          // A quick blood-red flash sells the sting right before the title slams in.
          id: "blood-flash",
          content: { type: "solidBackground", color: "#8b0000" },
          animation: {
            entrance: { name: "fadeIn", durationInFrames: 2 },
            exit: { name: "fadeOut", durationInFrames: 5 },
          },
          blendMode: "overlay",
          startFrame: TEXT_START_FRAME - 2,
          durationInFrames: 10,
          zIndex: 9,
        },
        {
          id: "blood-title",
          content: {
            type: "text",
            text: "world is ending as we are coming",
            preset: "horror",
            style: { fontSizePx: 62, letterSpacingPx: 1 },
            animation: {
              unit: "word",
              style: "kineticPop",
              unitDurationInFrames: 16,
              staggerFrames: 7,
              easing: { kind: "spring", preset: "wobbly" },
              exit: true,
              exitDurationInFrames: 20,
            },
            widthPct: 76,
          },
          transform: { yPct: 4 },
          animation: { loop: { name: "sway", amplitude: 1.1, speedHz: 0.15 } },
          effects: [{ name: "cameraShake", amplitudePx: 3, speed: 1.4 }],
          startFrame: TEXT_START_FRAME,
          durationInFrames: TEXT_DURATION_IN_FRAMES,
          zIndex: 10,
        },
      ],
    },
  ],
};

/**
 * AUDIO — not wired in (see file header). Once you add a track under
 * public/audio/, add this to `zombiePuddleHorrorEdit.audioTracks`:
 *
 * audioTracks: [
 *   {
 *     id: "horror-ambience",
 *     src: "audio/horror-ambience.mp3",
 *     role: "music",
 *     volume: 0.55,
 *     fadeInFrames: 45,
 *     fadeOutFrames: 45,
 *     loop: true,
 *   },
 *   {
 *     id: "sting",
 *     src: "audio/jump-scare-sting.mp3",
 *     role: "sfx",
 *     volume: 0.9,
 *     startFrame: 418, // synced to the blood-flash + title reveal above
 *   },
 * ],
 */
