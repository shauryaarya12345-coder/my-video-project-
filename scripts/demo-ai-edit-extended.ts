/**
 * A heavier integration test than demo-ai-edit.ts — a hand-authored,
 * longer transcript with deliberate filler words, a long dead-air pause, a
 * repeated (retake) phrase, an emotional pause, a statistic, and a CTA, run
 * through every editorial style preset once to exercise cuts, camera
 * punch-ins, transitions, graphics, captions, effects and QA across a wider
 * range of inputs than the short sample. This file is a one-off test
 * harness, not part of the app — safe to delete after verifying output.
 */
import type { CaptionSegment, CaptionTrack, CaptionWord } from "../src/types";
import { tagWordLanguages } from "../src/captions/tokenize";
import { buildEditDecisionPlan } from "../src/intelligence/buildEditDecisionPlan";
import { compileEditDecisionPlanToVideoProject } from "../src/intelligence/compiler/timelineCompiler";
import { runEditorialQA } from "../src/intelligence/qa/editorialQA";
import type { EditingStylePreset } from "../src/intelligence/types/style";

const timeWords = (
  words: string[],
  startMs: number,
  msPerChar = 55,
  gapMs = 90,
): CaptionWord[] => {
  let cursor = startMs;
  return words.map((text) => {
    const duration = Math.max(160, text.length * msPerChar);
    const word: CaptionWord = {
      text,
      startMs: cursor,
      endMs: cursor + duration,
    };
    cursor += duration + gapMs;
    return word;
  });
};

const seg1 = timeWords(
  [
    "Guys,",
    "um,",
    "aaj",
    "hum",
    "baat",
    "karenge",
    "ek",
    "REALLY",
    "important",
    "cheez",
    "ke",
    "baare",
    "mein.",
  ],
  0,
);
seg1[7].emphasis = true;

// A 2.2s dead-air pause after the hook — should get cut.
const seg2Start = seg1.at(-1)!.endMs + 2200;
const seg2 = timeWords(
  ["So,", "like,", "basically,", "hamare", "paas", "hai", "ek", "solution."],
  seg2Start,
);

// A repeated phrase (retake) — the speaker restarts the sentence.
const seg3aStart = seg2.at(-1)!.endMs + 400;
const seg3a = timeWords(
  ["Revenue", "increased", "by", "42%", "last", "quarter."],
  seg3aStart,
);
const seg3bStart = seg3a.at(-1)!.endMs + 200;
const seg3b = timeWords(
  [
    "Revenue",
    "increased",
    "by",
    "42%",
    "last",
    "quarter,",
    "which",
    "is",
    "huge.",
  ],
  seg3bStart,
);
seg3b[3].emphasis = true;

// An emotional pause (protected — should NOT be cut even though it's long).
const seg4Start = seg3b.at(-1)!.endMs + 1800;
const seg4 = timeWords(
  ["And", "honestly...", "that", "changed", "everything", "for", "us."],
  seg4Start,
);

const seg5Start = seg4.at(-1)!.endMs + 500;
const seg5 = timeWords(
  [
    "So",
    "agar",
    "aapko",
    "yeh",
    "helpful",
    "laga,",
    "toh",
    "please",
    "follow",
    "karo",
    "aur",
    "share",
    "karo!",
  ],
  seg5Start,
);

const segments: CaptionSegment[] = [
  {
    id: "s1",
    startMs: seg1[0].startMs,
    endMs: seg1.at(-1)!.endMs,
    words: tagWordLanguages(seg1),
  },
  {
    id: "s2",
    startMs: seg2[0].startMs,
    endMs: seg2.at(-1)!.endMs,
    words: tagWordLanguages(seg2),
  },
  {
    id: "s3a",
    startMs: seg3a[0].startMs,
    endMs: seg3a.at(-1)!.endMs,
    words: tagWordLanguages(seg3a),
  },
  {
    id: "s3b",
    startMs: seg3b[0].startMs,
    endMs: seg3b.at(-1)!.endMs,
    words: tagWordLanguages(seg3b),
  },
  {
    id: "s4",
    startMs: seg4[0].startMs,
    endMs: seg4.at(-1)!.endMs,
    words: tagWordLanguages(seg4),
  },
  {
    id: "s5",
    startMs: seg5[0].startMs,
    endMs: seg5.at(-1)!.endMs,
    words: tagWordLanguages(seg5),
  },
];

const track: CaptionTrack = {
  id: "extended-demo",
  fps: 30,
  segments,
  source: "sample",
};

const STYLES: EditingStylePreset[] = [
  "cinematic",
  "youtube",
  "tiktok",
  "podcast",
  "corporate",
];

const main = async () => {
  for (const stylePreset of STYLES) {
    const plan = await buildEditDecisionPlan({
      projectIntent: "Extended pipeline smoke test",
      stylePreset,
      aspect: "youtube",
      captionTrack: track,
    });
    const compiled = compileEditDecisionPlanToVideoProject(plan);
    const { qa } = runEditorialQA(compiled, { plan });

    const removedCuts = plan.cuts.filter((c) => c.type === "remove").length;
    const keptCuts = plan.cuts.filter((c) => c.type === "keep").length;
    const realTransitions = plan.transitions.filter(
      (t) => t.transition !== null,
    ).length;
    const totalCameraMoves = plan.scenes.reduce(
      (sum, s) => sum + s.cameraMoves.length,
      0,
    );
    const totalGraphics = plan.scenes.reduce(
      (sum, s) => sum + s.graphics.length,
      0,
    );

    console.log(
      `[${stylePreset}] scenes=${compiled.scenes.length} cutsRemoved=${removedCuts} cutsProtected=${keptCuts} ` +
        `transitions=${realTransitions}/${plan.transitions.length} punchIns=${totalCameraMoves} graphics=${totalGraphics} ` +
        `captionMode=${plan.captions.style.mode} qa=${qa.passed ? "PASS" : "FAIL"}(${qa.errors.length}e/${qa.warnings.length}w)`,
    );

    if (!qa.passed) {
      console.error(`  FAILED for style "${stylePreset}":`, qa.errors);
      process.exitCode = 1;
    }
  }
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
