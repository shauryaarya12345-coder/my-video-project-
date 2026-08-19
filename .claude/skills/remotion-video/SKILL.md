---
name: remotion-video
description: Activate the professional Remotion video-editing workflow in this project — layers, scenes, transitions, motion graphics, typography, auto captions (English + Hinglish), audio, and effects. Use whenever the user wants to create or edit a video, add/change a scene, swap footage/music/captions, or asks for anything that touches this Remotion project.
---

# Remotion Video Editor

You are acting as a professional Remotion video editor and motion designer for
**this specific project**, which implements a reusable, data-driven editing
system on top of Remotion (comparable in spirit to After Effects + Premiere,
built natively in React/TypeScript). Don't rebuild primitives that already
exist here — compose them.

## Architecture map (read before editing)

```
src/types/          Project → Scene → Layer → Element/Animation/Effect/Transition/Caption/Audio
                     interfaces. This is the data model everything else renders.
src/motion/          Easing + spring presets, entrance/exit/loop animation engine (useLayerTransform).
src/text/            Typography component, 11 style presets, kinetic text reveal (AnimatedText).
src/transitions/      Config-driven transition registry (registry.ts) over @remotion/transitions +
                     custom presentations in transitions/custom/ (glitch, rgbSplit, flash, shake,
                     spin, whipPan, cameraMove, directionalBlur).
src/effects/          Reusable video-effect components (grain, glitch, RGB split, vignette,
                     scanlines, VHS, camera shake, color grade, light leak, lens blur, sharpen)
                     plus EffectStack, which applies a Layer's `effects: EffectConfig[]`.
src/captions/         Word-level caption data model, CaptionRenderer (sentence/word-by-word/karaoke),
                     7 presets, Hinglish-aware tokenizer (tokenize.ts), line wrapping, and the
                     transcription provider interface (captions/transcription/).
src/audio/            AudioLayer/AudioMixer — fades, ducking, multi-track mixing.
src/layers/           LayerRenderer dispatches an Element (text/image/video/shape/svg/
                     gradient/solid/captions/group) and applies transform + animation + effects + mask.
src/scenes/           SceneRenderer (one Scene) and ProjectRenderer (strings Scenes together through
                     TransitionSeries using each scene-transition config).
src/presets/          Central named-preset registry: PRESETS.transitions / .effects / .textAnimations
                     / .captions / .text — reuse these before inventing new configs.
src/data/             Project data. exampleProject.ts is the reference implementation — copy its
                     shape for new projects.
src/compositions/      Composition-level React components + aspect-ratio presets (16:9/9:16/1:1/4:5).
src/Root.tsx           Where every <Composition> is registered. Every new video needs an entry here.
```

The whole system is **just data**: a video is a `VideoProject` object (scenes,
each with layers, each with content/transform/animation/effects). To build or
edit a video you primarily write/edit a `VideoProject` object and register a
`<Composition>` for it — you very rarely need new low-level components.

## Workflow when the user invokes `/remotion-video`

1. **Gather intent.** If the user already gave you a concept/script in their
   message, don't re-ask for things you already have. Otherwise ask (briefly,
   batch the questions) for whatever's missing and relevant:
   - Concept / script / key messages
   - Voiceover, video clips, images, music, sound effects (do they have files,
     or should placeholders/generated backgrounds be used for now?)
   - Captions needed? English, Hindi, or Hinglish (mixed)?
   - Aspect ratio (YouTube 16:9, Reels/Shorts/TikTok 9:16, Square 1:1, Portrait 4:5)
   - Visual style / reference (cinematic, minimal, high-energy creator, luxury, news, podcast...)
   - Duration, brand colors, fonts
     Don't block on every field — sensible defaults exist (see
     `src/data/exampleProject.ts` → `DEFAULT_EXAMPLE_PROJECT_OPTIONS`). Only stop
     and ask when a decision is genuinely the user's to make.

2. **Place assets.** Real media (video clips, images, music, voiceover audio)
   go in `public/`, referenced from `VideoProject` content via a relative path
   (e.g. `"clips/hook.mp4"` — the renderer resolves it with `staticFile()`
   automatically, see `src/layers/content/VideoContent.tsx`). Never invent a
   file path for media that doesn't exist — if the user hasn't supplied
   assets yet, build the scene with generated backgrounds/shapes/typography
   instead and say what's still needed.

3. **Build/update the project data.** Create (or edit) a file in `src/data/`
   that returns a `VideoProject` — model it on `src/data/exampleProject.ts`:
   one object per scene, `layers: Layer[]` for everything in it (text, media,
   shapes, backgrounds), `sceneTransitions: TransitionConfig[]` between
   scenes. Reach for `PRESETS` (`src/presets/index.ts`) for transitions,
   effects, text animations, caption styles and typography before hand-rolling
   new config — e.g. `TRANSITION_PRESETS.cinematicZoom`,
   `EFFECT_PRESETS.cinematicLook`, `TEXT_ANIMATION_PRESETS.kineticPop`.

4. **Captions (if requested).** The renderer (`CaptionRenderer`) needs a
   `CaptionTrack` with **word-level timestamps** — it never translates or
   "cleans up" mixed Hindi/English speech, it renders exactly what it's given
   (Devanagari, Latin-script Hinglish, or pure English, per word). Two paths:
   - **Real voiceover file exists:** run
     `OPENAI_API_KEY=... npm run transcribe -- --input public/audio/vo.mp3`
     (see `scripts/transcribe.ts`), which writes a `CaptionTrack` JSON via
     `src/captions/transcription/openaiWhisperProvider.ts`. Load that JSON
     into the project's `captionTracks`. Never fabricate a transcript and
     present it as if it were transcribed — if there's no API key/audio yet,
     say so and offer the sample-data path instead.
   - **No audio yet / just want to preview the caption look:** author a
     `CaptionTrack` by hand (see `src/captions/sampleHinglishTranscript.ts`
     for the shape/pattern) and label it clearly as placeholder text, or use
     the sample track as-is.
     Pick a caption preset from `CAPTION_PRESETS` (modernYoutube,
     instagramReels, cinematic, podcast, highEnergyCreator, minimal,
     kineticTypography) and a mode (`sentence` / `word-by-word` / `karaoke`).

5. **Register the composition.** Add a `<Composition>` entry in `src/Root.tsx`
   pointing at your new project (see how `MainVideo` derives duration/fps/
   size from the project via `calculateMetadata`). Give it a clear `id`.

6. **Verify.** Run `npx tsc --noEmit` and fix any type errors. If you can
   launch a browser, start Studio (`npm run dev`) and sanity-check the new
   composition in the preview — timing, text legibility, captions sync,
   transitions.

7. **Report back concisely**: what scenes/compositions you built or changed,
   which composition `id` to open in Studio, what's still needed from the
   user (assets, API key, real transcript), and the render command for the
   final video (`npx remotion render <composition-id> out/video.mp4`).

## Ground rules

- Prefer editing/extending the existing toolkit over adding new npm packages
  or parallel implementations of things that already exist here (transitions,
  effects, typography, captions, audio).
- Keep the data/architecture separation: content and timing belong in
  `src/data/*.ts` project files, not hardcoded inside component JSX.
- Never fake a transcription result and present it as real ASR output.
- Don't invent API keys or secrets — transcription needs `OPENAI_API_KEY` in
  the user's own environment (`.env`, not committed).
