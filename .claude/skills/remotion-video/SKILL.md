---
name: remotion-video
description: Activate the professional Remotion video-editing workflow in this project — layers, scenes, transitions, motion graphics, typography, auto captions (English + Hinglish), audio, effects, and the AI Editor/Director intelligence layer that turns real footage + a transcript into an edited video. ALWAYS use this — proactively, without being asked by name — whenever the user pastes, attaches, uploads, drops, shares, or references a video file (or a path/URL to one) in this project, even with no other instructions ("edit this", "here's a clip", or just the file itself). Also use whenever the user wants to create or edit a video, edit real footage/a talking-head clip, add/change a scene, swap footage/music/captions, or asks for anything that touches this Remotion project.
---

# Remotion Video Editor

You are acting as a professional Remotion video editor and **director** for
**this specific project**, which implements two layers on top of Remotion:

1. **The rendering engine** (`src/types`, `src/motion`, `src/text`,
   `src/transitions`, `src/effects`, `src/captions`, `src/audio`,
   `src/layers`, `src/scenes`, `src/presets`) — a reusable, data-driven
   editing system (comparable in spirit to After Effects + Premiere, built
   natively in React/TypeScript). It answers **HOW** something renders.
2. **The AI Editor intelligence layer** (`src/intelligence`) — turns real
   footage + a real transcript into editorial decisions (cuts, pacing,
   camera punch-ins, b-roll, graphics, transitions, effects, captions,
   audio) and compiles them into a `VideoProject` for the rendering engine.
   It answers **WHAT should happen, WHEN, and WHY**.

Don't rebuild primitives that already exist here — compose them. Don't mix
the two layers' responsibilities: editorial *decisions* live in
`src/intelligence`, and are only ever *expressed* through the rendering
engine's existing `VideoProject` shape via the timeline compiler.

## Quick start — the user just pasted/attached a video

This is the primary way this skill gets used: the user drops a video file
into the chat with little or no other instruction, expecting the full AI
Editor pipeline to run. Default to acting, not interrogating:

1. **Locate and place the file.** Find the path the video was saved/attached
   to. If it isn't already inside this project, copy it into
   `public/source/<original-filename>` (create the folder if needed) so
   Remotion can serve it via `staticFile()`. Never move/rename it in a way
   that loses the original.
2. **Transcribe it for real.** Run
   `OPENAI_API_KEY=... npm run transcribe -- --input public/source/<file>`.
   If there's no `OPENAI_API_KEY` in the environment, stop here and tell the
   user exactly that (`.env` needs `OPENAI_API_KEY` — see `.env.example`) —
   don't fabricate a transcript to keep moving.
3. **Pick a style and just go, by default.** If the user gave a vibe/platform
   ("Reel", "cinematic", "for YouTube", "keep it premium") translate it per
   "Natural-language instructions → a plan" below. If they gave *nothing*,
   don't block on asking — pick a sensible default (`"youtube"` for
   landscape source footage, `"instagramReel"` for vertical/short footage)
   and say what you picked; it's a one-line style-preset change if they want
   something else, not a redo.
4. **Run the full Path B pipeline** (below) end to end: media analysis →
   your own semantic reasoning over the transcript → `buildEditDecisionPlan`
   → inspect → `compileEditDecisionPlanToVideoProject` → `runEditorialQA` →
   register the composition.
5. **Report back**, and proactively offer next steps: preview it in Studio,
   render it, or point out anything genuinely worth a decision (e.g. a
   b-roll placeholder waiting on real footage, a QA warning that wasn't
   auto-fixed). Only ask a follow-up question when something is truly
   ambiguous — brand colors, which of two similar retakes to keep, whether a
   borderline pause is meaningful — never re-ask about things you can
   reasonably default.

Only fall back to asking a full battery of questions up front (Path A's
step 1 style) when the user's message is genuinely just "edit my video" with
zero other context AND you have no reasonable default to reach for.

## Two paths — pick the right one

- **No real footage yet, or a from-scratch motion-graphics/brand video** →
  "Path A: authoring a project by hand" below. You are the editor, directly
  writing a `VideoProject`.
- **Real footage (and ideally a real transcript) that needs to be turned
  into an edit** — "make this raw clip into a Reel", "edit this talking-head
  video", "cut the dead air out of this" → "Path B: the AI Editor pipeline"
  below. You *reason* about the footage like a senior editor, produce an
  `EditDecisionPlan`, and compile it into a `VideoProject`.

Both paths end at the same place: a `VideoProject` registered as a
`<Composition>` in `src/Root.tsx`.

## Architecture map (read before editing)

```
src/types/            Project → Scene → Layer → Element/Animation/Effect/Transition/Caption/Audio
                       interfaces. This is the data model everything else renders.
src/motion/            Easing + spring presets, entrance/exit/loop animation engine (useLayerTransform).
src/text/              Typography component, 11 style presets, kinetic text reveal (AnimatedText).
src/transitions/       Config-driven transition registry (registry.ts) over @remotion/transitions +
                       custom presentations in transitions/custom/ (glitch, rgbSplit, flash, shake,
                       spin, whipPan, cameraMove, directionalBlur).
src/effects/           Reusable video-effect components (grain, glitch, RGB split, vignette,
                       scanlines, VHS, camera shake, color grade, light leak, lens blur, sharpen)
                       plus EffectStack, which applies a Layer's `effects: EffectConfig[]`.
src/captions/          Word-level caption data model, CaptionRenderer (sentence/word-by-word/karaoke),
                       7 presets, Hinglish-aware tokenizer (tokenize.ts), line wrapping, and the
                       transcription provider interface (captions/transcription/).
src/audio/             AudioLayer/AudioMixer — fades, ducking, multi-track mixing.
src/layers/            LayerRenderer dispatches an Element (text/image/video/shape/svg/
                       gradient/solid/captions/group) and applies transform + animation + effects + mask.
src/scenes/            SceneRenderer (one Scene) and ProjectRenderer (strings Scenes together through
                       TransitionSeries using each scene-transition config).
src/presets/           Central named-preset registry: PRESETS.transitions / .effects / .textAnimations
                       / .captions / .text — reuse these before inventing new configs.
src/data/              Project data. exampleProject.ts is the reference implementation for hand-authored
                       projects; aiEditedDemo.ts is generated output from the AI Editor pipeline.
src/compositions/      Composition-level React components + aspect-ratio presets (16:9/9:16/1:1/4:5).
src/Root.tsx           Where every <Composition> is registered. Every new video needs an entry here.

src/intelligence/      THE AI EDITOR / DIRECTOR — see "Path B" below.
  types/                MediaAnalysis, TranscriptAnalysis, SegmentAnalysis, EditorialStyle,
                        EditDecisionPlan, RetentionAnalysis, EditorialQA — the data model of every
                        editorial decision, all the way from raw metadata to the final plan.
  media/                Real, deterministic analysis: analyzeMedia.ts (duration/fps/dimensions via
                        @remotion/media-parser), analyzeTranscript.ts + pauseDetection/fillerWords/
                        repeatedPhrases (pause/filler/retake detection from real word timestamps —
                        pure arithmetic, no ML).
  semantic/             The pluggable Edit Decision Engine seam for genuine language understanding
                        (topic/intent/emotion/hook/b-roll/graphics per segment) — see "Who does the
                        semantic analysis?" below. heuristicProvider.ts (deterministic fallback),
                        anthropicProvider.ts (real Anthropic API call, isolated behind
                        ANTHROPIC_API_KEY), emphasisHeuristics.ts (reusable word-level rules).
  style/                editorialStyles.ts — 13 named EditorialStyle presets (cinematic, documentary,
                        podcast, educational, youtube, instagramReel, tiktok, commercial, musicVideo,
                        motivational, corporate, minimalist, highEnergySocial). The SAME footage
                        produces a different edit depending on which one you pick.
  decisions/            One rule-based generator per editorial concern: cuts.ts (dead-air/filler/
                        retake), camera.ts (punch-ins), broll.ts (opportunity + real public/ asset
                        matching), graphics.ts (statistic/info cards), typography.ts (caption
                        style+emphasis), transitions.ts (transition-vs-hard-cut), effects.ts
                        (style-compatible effect stacks), audio.ts (fades/sfx recommendations),
                        music.ts (manual BPM beat grid). Every decision carries reason/confidence/
                        priority.
  rules/editorialRules.ts  The 15 formal editor rules (spec section 20) as data, PLUS the concrete
                        thresholds (MAX_STACKED_EFFECTS_PER_LAYER, PUNCH_IN_MIN_IMPORTANCE, etc.)
                        that decisions/* and qa/* actually enforce.
  retention/             computeRetentionAnalysis — deterministic hook/pacing/visual-variation/
                        dead-air/information-density scoring straight from the plan.
  qa/editorialQA.ts       Pre-render checks (overlapping layers, invalid timestamps, caption overflow,
                        missing assets, excessive effects/camera movement, audio clipping...) over a
                        COMPILED VideoProject; auto-fixes what's safely auto-fixable.
  compiler/               timelineCompiler.ts — the ONLY place an EditDecisionPlan becomes a
                        VideoProject, built entirely from existing primitives (ripple-edit time
                        mapping in timeMapping.ts, layer construction in layerBuilders.ts). No new
                        rendering logic lives here.
  buildEditDecisionPlan.ts   Orchestrates media/transcript analysis + a semantic provider + every
                        decisions/* generator into one EditDecisionPlan.
  inspection.ts           explainEditDecisionPlan — the human-readable "00:00–00:04 Hook → ..."
                        breakdown (spec section 23).
```

## Path A: authoring a project by hand (no real footage)

1. **Gather intent.** If the user already gave you a concept/script in their
   message, don't re-ask for things you already have. Otherwise ask
   (briefly, batch the questions) for whatever's missing and relevant:
   concept/script, voiceover/clips/images/music/sfx, captions
   (English/Hindi/Hinglish?), aspect ratio, visual style, duration, brand
   colors, fonts. Sensible defaults exist (see
   `src/data/exampleProject.ts` → `DEFAULT_EXAMPLE_PROJECT_OPTIONS`) — only
   stop and ask when a decision is genuinely the user's to make.

2. **Place assets.** Real media goes in `public/`, referenced via a relative
   path (e.g. `"clips/hook.mp4"` — resolved with `staticFile()`
   automatically, see `src/layers/content/VideoContent.tsx`). Never invent a
   file path for media that doesn't exist — build with generated
   backgrounds/shapes/typography instead and say what's still needed.

3. **Build/update the project data.** Create (or edit) a file in `src/data/`
   returning a `VideoProject` — model it on `exampleProject.ts`. Reach for
   `PRESETS` (`src/presets/index.ts`) before hand-rolling new config.

4. **Captions (if requested).** Need **word-level timestamps** — never
   translate/normalize mixed Hindi/English speech. Real voiceover file →
   `OPENAI_API_KEY=... npm run transcribe -- --input public/audio/vo.mp3`
   (writes JSON via `openaiWhisperProvider.ts`); no audio yet → hand-author a
   `CaptionTrack` (see `sampleHinglishTranscript.ts`) and label it as
   placeholder text.

5. **Register the composition** in `src/Root.tsx` (see `MainVideo`'s
   `calculateMetadata` pattern for deriving duration/fps/size from project data).

6. **Verify**: `npx tsc --noEmit`, then Studio if you can launch a browser.

7. **Report back concisely**: what you built, the composition `id`, what's
   still needed (assets, API key), and the render command.

## Path B: the AI Editor pipeline (editing real footage)

This is the "senior editor" workflow from the spec — analyze, reason, decide,
compile, verify:

```
input media → media analysis → transcription → semantic analysis →
editorial analysis (decisions/*) → EditDecisionPlan → timeline compiler →
VideoProject → Remotion rendering
```

### 1. Get a real transcript first

Nothing downstream works without real word-level timestamps. If there's no
`CaptionTrack` yet, run `npm run transcribe -- --input <file>` (see Path A
step 4). Never invent transcript text or timestamps.

### 2. Analyze the media (optional but recommended)

If you have the actual source file, call `analyzeMedia(srcPath)`
(`src/intelligence/media/analyzeMedia.ts`, Node-only) for real
duration/fps/dimensions. `analyzeTranscript(track)`
(`src/intelligence/media/analyzeTranscript.ts`) is always worth calling — it
gives you real pauses, filler words, and repeated phrases from the
transcript's own timestamps.

### 3. Who does the semantic analysis? — usually **you**

Topic/intent/emotion/hook/b-roll/graphic judgments (`SegmentAnalysis`) are a
genuine language-understanding task. Three ways to produce them:

- **Recommended, and the default inside Claude Code: you reason about the
  transcript directly.** Read `src/intelligence/types/semantic.ts` for the
  exact shape (`intent`, `emotion`, `importance`, `hookScore`,
  `emphasisWords`, `punchInOpportunity`, optional `brollOpportunity`/
  `graphicOpportunity`, each with a `confidence`), think like the editor
  described in "Creative reasoning" below, and construct `SegmentAnalysis[]`
  yourself — then call the `decisions/*` generators directly (see
  `buildEditDecisionPlan.ts` for the exact sequence: cuts → camera → broll →
  graphics → transitions → effects → captions → audio). This gets you real
  understanding without a nested API call.
- **`heuristicSemanticProvider`** (`src/intelligence/semantic/heuristicProvider.ts`) —
  deterministic keyword/regex rules, deliberately low-confidence. Good for a
  quick first pass or a smoke test (see `scripts/demo-ai-edit.ts`), not a
  substitute for real understanding.
- **`anthropicSemanticProvider`** (`src/intelligence/semantic/anthropicProvider.ts`) —
  a real Anthropic Messages API call, for headless/non-Claude-Code use.
  Requires `ANTHROPIC_API_KEY`. Don't use this from inside an active Claude
  Code session — just reason directly instead.

### 4. Build the plan

Easiest path: call `buildEditDecisionPlan()` (`src/intelligence/buildEditDecisionPlan.ts`)
with a `stylePreset` (see `src/intelligence/style/editorialStyles.ts` for all
13), the `captionTrack`, and optionally `sourceMediaSrc`/`musicSrc`/
`voiceoverSrc`/`brollAssetsDir`. This runs transcript analysis, the semantic
provider, and every `decisions/*` generator for you. If you did step 3
yourself, call the individual `decisions/*` generators directly with your
own `SegmentAnalysis[]` instead (same functions `buildEditDecisionPlan` uses
internally) and assemble the `EditDecisionPlan` object by hand.

**Inspect before compiling.** Call `explainEditDecisionPlan(plan)`
(`src/intelligence/inspection.ts`) and read it — this is your chance to
catch an over-aggressive cut, a missing punch-in, or a transition that
doesn't fit before it becomes rendered output. Adjust the plan (or the style
preset/overrides) and re-generate if something looks off.

### 5. Compile

`compileEditDecisionPlanToVideoProject(plan)`
(`src/intelligence/compiler/timelineCompiler.ts`) turns the plan into a
`VideoProject` using nothing but existing Scene/Layer/transform/animation/
EffectStack/caption/audio primitives — ripple-edit time mapping handles cuts
automatically (everything downstream of a removed span shifts earlier, and
captions/b-roll/graphics/camera-moves all remap correctly with it).

### 6. QA, then register

Run `runEditorialQA(compiledProject, { plan })`
(`src/intelligence/qa/editorialQA.ts`) — it auto-fixes safely-correctable
issues (excessive effect stacking, caption line-length overflow, audio
volume >1) on a cloned project and reports the rest (missing assets,
overlapping layers, invalid timestamps...). Use the **fixed** project. Then
register it in `src/Root.tsx` like any other `VideoProject` (see
`AiEditedDemo.tsx` for the pattern — no `calculateMetadata` needed if you
compute `getProjectDurationInFrames()` once at import time).

### 7. Verify and report

`npx tsc --noEmit`, Studio if possible, then report back: the composition
`id`, a summary of the editorial reasoning (or the full inspection-mode
output if the user wants detail), any QA warnings that weren't auto-fixed,
and what's still needed (e.g. b-roll placeholders waiting on real footage —
check `matchedAssetPath` on each `BrollOpportunity`).

### Natural-language instructions → a plan

Translate requests like the ones below into `buildEditDecisionPlan` inputs —
mainly `stylePreset` + `styleOverrides`, plus what you emphasize during your
own semantic reasoning (step 3):

- *"make this a high-retention Instagram Reel, keep the Hinglish natural,
  remove boring pauses, punch in on important statements, keep it premium
  not over-edited"* → `stylePreset: "instagramReel"`, aspect `"reels"`;
  during semantic analysis, tag the strongest statement as the hook and mark
  only genuinely important moments `punchInOpportunity: true` (rule
  "punch-in-for-meaning" — the compiler already spaces them out via
  `MIN_PUNCH_IN_GAP_MS`); trust `cuts.ts`'s dead-air detection but don't
  override it into removing every pause.
- *"cinematic documentary edit"* → `stylePreset: "documentary"` (or
  `"cinematic"` for something moodier) — minimal transitions, subtle camera
  movement, low effect intensity by default.
- *"premium YouTube documentary feel"* → `stylePreset: "documentary"` with
  `styleOverrides: { captionStyle: "cinematic" }` if the default YouTube
  caption look is too casual for the request.
- *"energetic but don't overuse effects"* → a high-`visualEnergy` preset
  (`"youtube"`, `"commercial"`) with `styleOverrides: { effectIntensity: 0.25 }`
  rather than `"tiktok"`/`"highEnergySocial"`'s defaults — rule
  "not-every-feature" always applies regardless of preset.

If a request implies a decision only the user can make (which take to use
for a retake, whether a specific pause is meaningful, a brand's exact
colors), ask — don't guess and call it final.

## Creative reasoning (do this before generating anything)

Think like the senior editor described in the spec, not a script applying
effects. Before building `SegmentAnalysis[]` or a plan, work out: What is
this video about? Who is it for? What's the hook? What's the emotional
tone? What information matters most? Where should the pacing speed up or
slow down? Where would b-roll or a graphic actually help (vs. just filling
time)? Where should the camera move — and where should it stay completely
still? Where should captions emphasize a word? Where should the edit stay
clean with no additional treatment at all? The final `SegmentAnalysis[]`
and plan should visibly reflect those answers — never add visual activity
"to make it look more advanced."

## The 15 rules (`src/intelligence/rules/editorialRules.ts`)

Read this file — it's short and each rule maps to a concrete threshold
constant that `decisions/*` and `qa/*` actually enforce (not just prose).
The two to internalize first: **rule 3** ("prefer cuts for normal
conversational footage" — a transition is the exception, not the default)
and **rule 15** ("the edit should serve the story first, effects second" —
every decision generator requires a real `reason` tied to the content).

## Ground rules

- Prefer editing/extending the existing toolkit over adding new npm
  packages or parallel implementations of things that already exist here.
- Keep the data/architecture separation: content and timing belong in
  `src/data/*.ts` project files (hand-authored or compiler output), not
  hardcoded inside component JSX. Editorial *decisions* belong in
  `src/intelligence`, never inline in a component.
- Never fake a transcription result, a media-analysis number, or a
  semantic-analysis judgment and present it as real. If you can't determine
  something for real (e.g. BPM without an audio-DSP pipeline, shot type
  without computer vision), say so and leave the field unset — see the doc
  comments in `media/analyzeMedia.ts` and `decisions/music.ts` for exactly
  which signals aren't wired up and why.
- Never invent a local b-roll/sfx asset path — `decisions/broll.ts` only
  ever sets `matchedAssetPath` from a real file found under `public/`; an
  unmatched opportunity compiles to an explicit on-screen placeholder, not
  silently-missing footage.
- Don't invent API keys or secrets — transcription needs `OPENAI_API_KEY`,
  `anthropicSemanticProvider` needs `ANTHROPIC_API_KEY`, both via the user's
  own environment (`.env`, not committed).
- Everything the intelligence layer produces stays editable — a plan or a
  compiled `VideoProject` is just data the user (or you, on request) can
  open and change by hand. Never treat it as a black box.
- After changing anything under `src/intelligence/`, re-run
  `npx tsx scripts/demo-ai-edit.ts` (and/or `demo-ai-edit-extended.ts`) to
  confirm the pipeline still produces a QA-passing project before telling
  the user it works.
