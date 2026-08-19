---
description: Create or edit a professional video using this project's Remotion editing system — from-scratch motion graphics/brand videos, or AI-directed edits of real footage (cuts, pacing, punch-ins, b-roll, captions, transitions, effects, audio).
---

Activate the `remotion-video` skill and follow it for this request.

The user's request: $ARGUMENTS

First decide which path the skill describes applies:

- **Path A** (author a project by hand) — the request is a from-scratch
  concept/script/brand video with no real source footage to edit.
- **Path B** (the AI Editor pipeline) — the request references real footage,
  a recording, or a transcript to edit (e.g. "edit this footage into...",
  "make this clip into a Reel", "cut the dead air out of this video", "give
  this a cinematic documentary edit"). Follow the skill's Path B steps in
  order: get/confirm a real transcript, analyze the media, reason about the
  content yourself (the recommended semantic-analysis path — don't call an
  external API for this from inside Claude Code), build the
  `EditDecisionPlan`, inspect it with `explainEditDecisionPlan` before
  compiling, compile with `compileEditDecisionPlanToVideoProject`, run
  `runEditorialQA` and use the fixed project, then register it.

If the request is empty or just "/remotion-video" with no details, ask the
user (briefly, batching your questions) — for Path A: concept/script,
voiceover/clips/images/music/sound effects, whether captions are needed (and
in what language mix — English, Hindi, or Hinglish), aspect ratio, visual
style/references, target duration, brand colors, and fonts. For Path B:
where the source footage/transcript is, the target platform/aspect ratio,
desired editing style (or let them describe it in their own words — e.g.
"premium but not over-edited" — and translate that into a style
preset + overrides per the skill's guidance), and whether they have
music/b-roll assets to reference.

Whichever path applies, follow the skill's workflow exactly, including
verification (`npx tsc --noEmit`, and for Path B changes to
`src/intelligence/`, re-running `npm run ai-edit-demo`) and the final report
back to the user (composition `id`, what's still needed, the render
command — and for Path B, a concise summary of the editorial reasoning).
