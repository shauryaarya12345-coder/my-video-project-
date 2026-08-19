# `public/assets/`

Local, render-time media for this project. Nothing under `public/` is ever
downloaded during a render — Remotion serves it straight from disk via
`staticFile()`. This is the fix for "the final render depends on a URL that
might be unreachable": every asset a project uses should live here.

Every file this project's compositions actually expect is declared in
`src/assets/manifest.ts` (`AssetManifest` entries — id, type, path, whether
it's required, and what it's for). Run `npm run validate-assets` (or
`npm run preflight`, which includes it) to check what's present vs. missing
before you render.

| Folder | For | Referenced via |
|---|---|---|
| `audio/` | Voiceover recordings | `AudioClipConfig` with `role: "voiceover"` |
| `music/` | Background music beds | `AudioClipConfig` with `role: "music"` |
| `sfx/` | One-shot sound effects (stings, whooshes, impacts) | `AudioClipConfig` with `role: "sfx"` |
| `images/` | Static images (photos, logos, graphics) | `ImageContent` layers |
| `video/` | Video clips (b-roll, talking-head footage) | `VideoContent` layers |
| `fonts/` | Local font files, as a fallback when a Google Font can't be fetched at render time (no internet) | see `src/text/fonts.ts` and `WINDOWS_SETUP.md` |
| `broll/` | Pool of b-roll clips the AI Editor's b-roll intelligence picks from | `src/intelligence/decisions/broll.ts` (reads this directory for real files — never invents a path) |

**There are no placeholder binary files in these folders.** A fake `.mp3` or
`.mp4` that isn't real media would either crash the render with a confusing
codec error, or (worse) silently "work" and mislead you into thinking an
asset is in place when it isn't. Instead, missing-but-expected assets are
tracked as data in `src/assets/manifest.ts` with `required: false` and a
clear description — `validate-assets`/`preflight` will list them as
warnings, not silently ignore them.

To add a real asset: drop the file at the path its manifest entry declares,
re-run `npm run validate-assets`, and the warning clears.
