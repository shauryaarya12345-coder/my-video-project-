/**
 * Local asset manifest — the single source of truth for every external media
 * file (audio/music/sfx/image/video/font/b-roll) a project references.
 *
 * This exists because the rendering engine and AI Editor must never assume a
 * network download will succeed at render time (see WINDOWS_SETUP.md and
 * scripts/preflight.ts). Every asset a Remotion project needs — required or
 * optional — is declared here with its expected local path under `public/`,
 * so `AssetValidator` (see AssetValidator.ts) can check it exists *before*
 * rendering, instead of letting Remotion fail deep inside a render with a
 * raw ENOENT.
 *
 * This module is plain data (no node:fs), so it's safe to import from
 * anywhere, including browser-bundled composition code.
 */

export type AssetType =
  | "audio" // voiceover
  | "music"
  | "sfx"
  | "image"
  | "video"
  | "font"
  | "broll";

export interface AssetManifestEntry {
  /** Stable identifier, unique within a manifest. */
  id: string;
  type: AssetType;
  /** Path relative to `public/` — matches what you'd pass to Remotion's `staticFile()`. */
  path: string;
  /** Expected duration in seconds, if known/relevant (e.g. music beds). Informational only. */
  duration?: number;
  /** If true, a missing file is a hard error. If false, it's a warning (the project degrades gracefully). */
  required: boolean;
  /** Human-readable explanation of what this asset is for and where it's used. */
  description: string;
}

export type AssetManifest = AssetManifestEntry[];

/**
 * Assets referenced by `src/data/zombiePuddleHorrorEdit.ts`.
 * The source video is real and committed. The horror SFX/music bed is
 * documented but was never sourced (this sandbox's network egress policy
 * blocks every third-party media host — see git history) — it stays
 * `required: false` and absent from `audioTracks` until a real file is
 * dropped in place. Never fabricate this file to make validation pass.
 */
export const ZOMBIE_HORROR_EDIT_MANIFEST: AssetManifest = [
  {
    id: "zombie-source-video",
    type: "video",
    path: "source/zombie-walking-in-puddle.mp4",
    duration: 21.167,
    required: true,
    description:
      "Source footage for the ZombiePuddleHorrorEdit composition (scene 'Zombie in the puddle', layer 'zombie-footage').",
  },
  {
    id: "horror-ambience",
    type: "music",
    path: "assets/music/horror-ambience.mp3",
    required: false,
    description:
      "Background horror ambience/music bed. Not currently wired into zombiePuddleHorrorEdit.audioTracks — " +
      "see the comment block at the bottom of src/data/zombiePuddleHorrorEdit.ts for the exact AudioClipConfig to add once this file exists.",
  },
  {
    id: "jump-scare-sting",
    type: "sfx",
    path: "assets/sfx/jump-scare-sting.mp3",
    required: false,
    description:
      "One-shot jump-scare sting, meant to land at frame 418 (synced to the blood-flash + title reveal). " +
      "Not currently wired into zombiePuddleHorrorEdit.audioTracks — see src/data/zombiePuddleHorrorEdit.ts.",
  },
];

/** Assets referenced by the local, zero-external-dependency `demo/` project (see src/data/demoProject.ts). */
export const DEMO_PROJECT_MANIFEST: AssetManifest = [
  {
    id: "demo-talking-head-placeholder",
    type: "video",
    path: "assets/video/demo-talking-head.mp4",
    required: false,
    description:
      "Optional talking-head clip for the local demo. When absent, the demo renders its cut/caption/punch-in " +
      "choreography over a generated gradient placeholder instead — see src/data/demoProject.ts.",
  },
  {
    id: "demo-music-placeholder",
    type: "music",
    path: "assets/music/demo-background-music.mp3",
    required: false,
    description: "Optional background music bed for the local demo. Demo renders silent (video-only) without it.",
  },
  {
    id: "demo-sfx-placeholder",
    type: "sfx",
    path: "assets/sfx/demo-whoosh.mp3",
    required: false,
    description: "Optional transition whoosh SFX for the local demo. Demo renders silent (video-only) without it.",
  },
  {
    id: "demo-broll-placeholder",
    type: "broll",
    path: "assets/broll/",
    required: false,
    description:
      "Optional B-roll folder for the local demo's B-roll intelligence. When empty, the demo shows a text-labeled " +
      "'B-ROLL PLACEHOLDER' card instead of real footage — see src/intelligence/decisions/broll.ts, which reads this directory for real.",
  },
];

/** All manifests registered in this project, keyed by a short project name. Extend as you add projects. */
export const ALL_MANIFESTS: Record<string, AssetManifest> = {
  "zombie-puddle-horror-edit": ZOMBIE_HORROR_EDIT_MANIFEST,
  "demo-project": DEMO_PROJECT_MANIFEST,
};
