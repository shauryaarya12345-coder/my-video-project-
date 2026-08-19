import { analyzeMedia } from "./media/analyzeMedia";
import { analyzeTranscript } from "./media/analyzeTranscript";
import { heuristicSemanticProvider } from "./semantic/heuristicProvider";
import type { SemanticAnalysisProvider } from "./semantic/provider";
import { resolveEditorialStyle } from "./style/editorialStyles";
import { generateAudioDecisions } from "./decisions/audio";
import { matchBrollAssets, collectBrollOpportunities } from "./decisions/broll";
import { generateCameraMoveDecisions } from "./decisions/camera";
import { generateCutDecisions } from "./decisions/cuts";
import { generateEffectDecisions } from "./decisions/effects";
import {
  capGraphicsPerScene,
  generateGraphicOpportunities,
} from "./decisions/graphics";
import { buildMusicDecision } from "./decisions/music";
import type { ManualBeatGridInput } from "./decisions/music";
import { generateTransitionDecisions } from "./decisions/transitions";
import { generateCaptionDecision } from "./decisions/typography";
import type { AspectRatioName } from "../compositions/aspectRatios";
import type { CaptionTrack } from "../types";
import type { EditDecisionPlan, SceneEditPlan } from "./types/plan";
import type { SegmentAnalysis } from "./types/semantic";
import type { EditingStylePreset, EditorialStyle } from "./types/style";

export interface SceneBoundaryInput {
  startMs: number;
  endMs: number;
  name?: string;
}

export interface BuildEditDecisionPlanInput {
  projectIntent: string;
  audience?: string;
  stylePreset: EditingStylePreset;
  styleOverrides?: Partial<EditorialStyle>;
  aspect: AspectRatioName;
  /** Path/URL to the source recording — analyzed for real duration/fps/dimensions via analyzeMedia. */
  sourceMediaSrc?: string;
  /** Real, word-level transcript (see src/captions/transcription) — never fabricated. */
  captionTrack: CaptionTrack;
  /** Defaults to the deterministic heuristic fallback — pass a real provider (or do this step in Claude itself) for genuine understanding. */
  semanticProvider?: SemanticAnalysisProvider;
  /** Explicit scene boundaries; auto-derived from segment intent + a target length when omitted. */
  sceneBoundaries?: SceneBoundaryInput[];
  brollAssetsDir?: string;
  musicSrc?: string;
  voiceoverSrc?: string;
  manualBeatGrid?: ManualBeatGridInput;
}

const DEFAULT_SCENE_TARGET_MS = 20000;
const SCENE_BREAK_INTENTS = new Set(["hook", "cta", "conclusion"]);

const deriveSceneBoundaries = (
  segments: SegmentAnalysis[],
): SceneBoundaryInput[] => {
  if (segments.length === 0) return [];
  const boundaries: SceneBoundaryInput[] = [];
  let currentStart = segments[0].startMs;

  for (let i = 1; i < segments.length; i += 1) {
    const segment = segments[i];
    const elapsed = segment.startMs - currentStart;
    if (
      elapsed >= DEFAULT_SCENE_TARGET_MS ||
      SCENE_BREAK_INTENTS.has(segment.intent.value)
    ) {
      boundaries.push({ startMs: currentStart, endMs: segments[i - 1].endMs });
      currentStart = segment.startMs;
    }
  }
  boundaries.push({
    startMs: currentStart,
    endMs: segments[segments.length - 1].endMs,
  });
  return boundaries;
};

const buildReasoningLog = (
  style: EditorialStyle,
  segments: SegmentAnalysis[],
  plan: Pick<EditDecisionPlan, "cuts" | "transitions" | "scenes">,
): string[] => {
  const log: string[] = [];
  log.push(
    `Editorial style: "${style.preset}" (pacing: ${style.pacing}, transitions: ${style.transitionFrequency}).`,
  );

  const hook = segments[0];
  if (hook) {
    log.push(
      `Hook (0:00): "${hook.text.slice(0, 80)}" — hookScore ${hook.hookScore.toFixed(2)} (source: ${hook.source}).`,
    );
  }

  const removed = plan.cuts.filter((c) => c.type === "remove");
  if (removed.length > 0) {
    const totalSeconds = (
      removed.reduce((sum, c) => sum + (c.endMs - c.startMs), 0) / 1000
    ).toFixed(1);
    log.push(
      `${removed.length} cut(s) proposed (dead air/filler/retakes), totaling ${totalSeconds}s removed.`,
    );
  }

  const realTransitions = plan.transitions.filter((t) => t.transition !== null);
  log.push(
    `${realTransitions.length}/${plan.transitions.length} scene boundaries use a real transition; the rest are hard cuts.`,
  );

  const totalCameraMoves = plan.scenes.reduce(
    (sum, s) => sum + s.cameraMoves.length,
    0,
  );
  if (totalCameraMoves > 0)
    log.push(
      `${totalCameraMoves} punch-in(s) proposed on high-importance moments.`,
    );

  const totalBroll = plan.scenes.reduce((sum, s) => sum + s.broll.length, 0);
  const matchedBroll = plan.scenes.reduce(
    (sum, s) => sum + s.broll.filter((b) => b.matchedAssetPath).length,
    0,
  );
  if (totalBroll > 0)
    log.push(
      `${totalBroll} b-roll opportunity(ies) identified — ${matchedBroll} matched to real assets, ${totalBroll - matchedBroll} left as placeholders.`,
    );

  return log;
};

/**
 * The Edit Decision Engine entry point (Phases 1-3): runs real transcript
 * analysis, delegates semantic understanding to a SemanticAnalysisProvider
 * (heuristic by default — pass a real one, or have Claude perform this step
 * directly and hand in pre-built `segments`), then runs every rule-based
 * decisions/* generator to assemble a complete, inspectable EditDecisionPlan.
 * Nothing here talks to the rendering engine — see compiler/ for that.
 */
export const buildEditDecisionPlan = async (
  input: BuildEditDecisionPlanInput,
): Promise<EditDecisionPlan> => {
  const style = resolveEditorialStyle(input.stylePreset, input.styleOverrides);
  const transcript = analyzeTranscript(input.captionTrack);
  const sourceMedia = input.sourceMediaSrc
    ? await analyzeMedia(input.sourceMediaSrc)
    : undefined;

  const provider = input.semanticProvider ?? heuristicSemanticProvider;
  const segments = await provider.analyze({
    track: input.captionTrack,
    projectIntent: input.projectIntent,
    audience: input.audience,
  });

  const boundaries = input.sceneBoundaries ?? deriveSceneBoundaries(segments);
  const brollAssetsDir = input.brollAssetsDir ?? "public/broll";

  const scenes: SceneEditPlan[] = boundaries.map((boundary, index) => {
    const sceneSegments = segments.filter(
      (s) => s.startMs >= boundary.startMs && s.startMs < boundary.endMs,
    );
    return {
      id: `scene-${index}`,
      name: boundary.name,
      startMs: boundary.startMs,
      endMs: boundary.endMs,
      segments: sceneSegments,
      cameraMoves: generateCameraMoveDecisions(sceneSegments, style),
      broll: matchBrollAssets(
        collectBrollOpportunities(sceneSegments),
        brollAssetsDir,
      ),
      graphics: capGraphicsPerScene(
        generateGraphicOpportunities(sceneSegments),
      ),
    };
  });

  const cuts = generateCutDecisions(
    transcript.pauses,
    transcript.fillerWords,
    transcript.repeatedPhrases,
    segments,
  );
  const transitions = generateTransitionDecisions(scenes, style);
  const effects = scenes.flatMap((scene) =>
    generateEffectDecisions(scene, style),
  );
  const captions = generateCaptionDecision(segments, style);
  const audio = generateAudioDecisions(scenes, transitions, style);
  const music = buildMusicDecision(input.manualBeatGrid);

  const plan: EditDecisionPlan = {
    projectIntent: input.projectIntent,
    audience: input.audience,
    style,
    aspect: input.aspect,
    sourceMedia,
    transcript,
    musicSrc: input.musicSrc,
    voiceoverSrc: input.voiceoverSrc,
    scenes,
    cuts,
    transitions,
    effects,
    captions,
    audio,
    music,
    reasoning: [],
  };

  plan.reasoning = buildReasoningLog(style, segments, plan);
  return plan;
};
