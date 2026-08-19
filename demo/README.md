# Local demo

The `Demo-Local` Studio composition (`src/data/demoProject.ts` +
`src/compositions/DemoProject.tsx`, registered in `src/Root.tsx`) is a
self-contained proof that the rendering engine works with **zero required
external downloads**:

- **Cuts** — four scenes back to back (hook → b-roll placeholder → punch-in
  graphic → captions), the same unit the AI Editor's cut decisions operate on.
- **Transitions** — `fade`, `slide`, and the custom `glitch` presentation
  between scenes, from the same registry every other composition uses.
- **Punch-ins / camera movement** — `zoomPulse` + `cameraShake` effects on a
  text layer, standing in for the camera-move decisions the AI Editor would
  generate over real footage.
- **Graphics** — kinetic word-by-word text reveal (scene 1's hook).
- **Effects** — `colorGrade`, `vignette`, `filmGrain` stacked on scene 4's background.
- **Audio ducking** — not demonstrated here (there's no real voiceover/music
  file to duck against without inventing one) — see
  `src/audio/ducking.ts` and `zombiePuddleHorrorEdit.ts`'s documented
  `AudioClipConfig` for the real mechanism, and `DEMO_PROJECT_MANIFEST` in
  `src/assets/manifest.ts` for the optional music/sfx files that would
  enable it here.
- **B-roll intelligence** — scene 2 shows the actual gap honestly: with
  `public/assets/broll/` empty, it renders a labeled placeholder card
  instead of pretending to have footage. Drop real clips in that folder and
  `src/intelligence/decisions/broll.ts` will pick them up for real.
- **Hinglish captioning** — scene 4 renders `sampleHinglishTranscript`
  (`src/captions/sampleHinglishTranscript.ts`, mixed Hindi/English in both
  Devanagari and Latin script) through the `highEnergyCreator` caption preset.

Render or preview it like any other composition:

```
npm run dev              # Studio — select "Demo-Local"
npx remotion render Demo-Local out/demo.mp4
```

No `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, or third-party media/asset
download is required to render this composition. The only network dependency
left is Google Fonts (see `src/text/fonts.ts` and
`public/assets/fonts/README.md` for the offline fallback path) and, in a
network-restricted sandbox only, Remotion's one-time headless-Chrome
download (see `WINDOWS_SETUP.md` — not an issue on a normal internet
connection).
