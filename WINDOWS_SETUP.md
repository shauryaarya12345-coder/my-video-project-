# Windows local setup

This project was developed in a network-restricted sandbox (Linux
container, no access to `remotion.media` or third-party media hosts). Every
instruction below is based on what's actually installed in this repo
(`remotion@4.0.513`, `@remotion/cli@4.0.513`, `@remotion/renderer@4.0.513`)
— checked directly against those packages' own source, not guessed. Run
`npm run preflight` at any point to re-check your own machine against these
same facts.

## Requirements

- **Node.js** — 18 or newer. This project was developed and tested against
  Node v22.22.2. Get it from https://nodejs.org (the Windows installer adds
  `node`/`npm` to PATH for you).
- **npm** — ships with Node.js. No separate install.
- **A Chromium-based browser for rendering** — see "The render browser"
  below. On a normal internet connection you don't need to do anything;
  Remotion downloads one automatically the first time you render.
- **FFmpeg** — **not required as a separate install.** Remotion 4.x bundles
  a compiled ffmpeg/ffprobe inside the platform-specific `@remotion/compositor-*`
  package (e.g. `@remotion/compositor-win32-x64-msvc` on Windows), which
  `npm install` fetches automatically like any other dependency.
- **`OPENAI_API_KEY`** — optional. Only needed if you run
  `npm run transcribe` to transcribe a new voiceover with the real OpenAI
  Whisper API. Studio, editing, and rendering all work without it — see
  `src/captions/transcription/README.md` for the no-API manual-transcript
  path.
- **`ANTHROPIC_API_KEY`** — optional. Only needed for headless (non-Claude-Code)
  use of the AI Editor's semantic-analysis step
  (`src/intelligence/semantic/anthropicProvider.ts`). Not needed when
  reasoning "as Claude" inside Claude Code, and not needed by the
  deterministic heuristic fallback provider.

## Installation

```powershell
git clone <this-repo-url>
cd my-video-project-
npm install
```

`npm install` alone downloads every npm package this project needs,
including the Windows-native ffmpeg/ffprobe binaries — no manual FFmpeg
install, no separate download step.

Copy the environment template if you plan to use either optional API key:

```powershell
copy .env.example .env
```

Then check your machine is ready:

```powershell
npm run preflight
```

This prints a ✓/✗ report covering Node, dependencies, Remotion version, the
render browser, local assets, fonts, project config, the output directory,
and env vars — and ends with either `READY TO RENDER` or `NOT READY` plus
exactly what to fix.

## The render browser

Remotion renders by driving a real (headless) Chromium browser. By default,
the first time you render or preview, `@remotion/renderer` downloads a
matching **Chrome Headless Shell** build into `node_modules/.remotion/` in
this project (not a system-wide install) — a one-time ~100MB download that
needs normal internet access. This is exactly what failed inside the
sandbox this project was built in (`403 Host not in allowlist: remotion.media`)
— on your own Windows machine, with normal internet access, this step just
works, automatically, once.

If you'd rather use a Chrome or Edge you already have installed (or want to
avoid the download entirely), point Remotion at it explicitly — this is a
real, documented Remotion option, not a workaround:

**Option A — CLI flag, per render:**

```powershell
npx remotion render MainVideo out/video.mp4 --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"
```

**Option B — project-wide, in `remotion.config.ts`:**

```ts
Config.setBrowserExecutable(
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
);
```

(Common Windows install paths: Chrome at
`C:\Program Files\Google\Chrome\Application\chrome.exe`, Edge at
`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`. `npm run preflight`
checks these same locations and tells you if it found one.)

## Development

```powershell
npm run dev
```

Opens Remotion Studio in your browser. Pick a composition from the
left sidebar — `Demo-Local` is the fully self-contained one (see `demo/README.md`),
`ZombiePuddleHorrorEdit` is the hand-authored zombie-clip edit,
`Showcase-*` are reference galleries for transitions/text/captions/effects,
and `Showcase-AIEditPlan` is the AI Editor's own compiled demo output.

## Rendering

```powershell
npx remotion render <composition-id> out/output.mp4
```

For example:

```powershell
npx remotion render Demo-Local out/demo.mp4
npx remotion render ZombiePuddleHorrorEdit out/zombie-horror-edit.mp4
```

`out/` is created automatically and is git-ignored — nothing under it is
checked in.

Before rendering a project of your own, run `npm run validate-assets` (or
just `npm run preflight`, which includes it) — it checks every asset your
compositions reference against the filesystem and tells you exactly what's
missing and where it's supposed to go, instead of letting the render fail
partway through with a raw file-not-found error.

## Troubleshooting

**"Received a status code of 403 while downloading ... remotion.media"**
Your network is blocking the one-time Chrome Headless Shell download. On a
normal Windows machine this means a firewall/proxy/antivirus is blocking
`remotion.media` — allow it, or use `--browser-executable` (see above) to
skip the download and use an installed Chrome/Edge instead.

**"FFmpeg not found" / codec errors**
Shouldn't happen from a normal `npm install` — Remotion bundles ffmpeg via
`@remotion/compositor-win32-x64-msvc`. If you see this, delete
`node_modules` and run `npm install` again; a partial/interrupted install is
the usual cause.

**Missing asset error** (e.g. `Missing asset: public/assets/sfx/horror-impact.wav`)
Run `npm run validate-assets` for the full picture. The message tells you
exactly which file is expected and why — either add the real file at that
path, or edit the project data (`src/data/*.ts`) to remove/replace the
reference. Never rename a placeholder file to make the error disappear; the
render will look wrong (or crash on a bad codec) instead.

**Missing/wrong font in the rendered video**
Google Fonts (`src/text/fonts.ts`) load over the network the first time
Chrome renders a frame that uses them; a failed fetch now falls back to the
font's system fallback (e.g. Arial Black) instead of crashing the render —
but the text won't look like the intended typeface. Check your internet
connection, or switch to a local font file (see
`public/assets/fonts/README.md`).

**"OPENAI_API_KEY is not set"**
Only thrown by `npm run transcribe`. Either set the key in `.env`, or skip
Whisper entirely and hand-write a transcript — see
`src/captions/transcription/README.md` and
`npx tsx scripts/validate-transcript.ts --input <file>`.

**Permission errors writing to `out/` or `node_modules/.remotion/`**
Usually antivirus/OneDrive locking a file mid-write on Windows. Exclude the
project folder from real-time antivirus scanning, or move the project
outside a OneDrive-synced folder, and retry.

**Windows path issues**
This project never hardcodes an absolute path — everything is relative to
the project root (`public/...`, `out/...`, `node_modules/.remotion/...`).
If you see a path error, it's almost always a value *you* passed on the
command line; on PowerShell, wrap any path containing spaces or backslashes
in double quotes, as in the `--browser-executable` examples above.
