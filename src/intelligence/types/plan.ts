import type {
  AudioClipConfig,
  CaptionStyle,
  EffectConfig,
  TransitionConfig,
} from "../../types";
import type { AspectRatioName } from "../../compositions/aspectRatios";
import type { MediaAnalysis } from "./media";
import type {
  BrollOpportunity,
  GraphicOpportunity,
  SegmentAnalysis,
} from "./semantic";
import type { EditorialStyle } from "./style";
import type { TranscriptAnalysis } from "./transcriptAnalysis";

/** Every decision in the plan carries why it was made, how sure the engine is, and how important it is. */
export interface Reasoned {
  reason: string;
  confidence: number;
  priority: number;
}

export interface CutDecision extends Reasoned {
  type: "remove" | "keep";
  startMs: number;
  endMs: number;
}

export interface CameraMoveDecision extends Reasoned {
  startMs: number;
  endMs: number;
  /** 100 = normal framing, >100 = punch-in. Per rule 4, kept subtle and varied — see decisions/camera.ts. */
  scalePercent: number;
  anchor?: "center" | "left" | "right";
}

export interface TransitionDecision extends Reasoned {
  /** Between compiled scene[i] and scene[i+1]. */
  atSceneBoundaryIndex: number;
  /** `null` = a deliberate hard cut, chosen over a transition — the default per rule 3. */
  transition: TransitionConfig | null;
}

export interface EffectDecision extends Reasoned {
  sceneId: string;
  layerId?: string;
  effect: EffectConfig;
  startMs?: number;
  endMs?: number;
}

export interface CaptionDecision extends Reasoned {
  style: CaptionStyle;
  emphasisWords: string[];
}

export interface AudioDecision extends Reasoned {
  type: "duck" | "sfx" | "fadeIn" | "fadeOut";
  atMs: number;
  durationMs?: number;
  clip?: AudioClipConfig;
}

export interface MusicDecision extends Reasoned {
  /** Only set from a value the user/caller supplied — never auto-detected (no audio DSP wired here). */
  bpm?: number;
  beatOffsetMs?: number;
  alignCutsToBeat: boolean;
}

export interface SceneEditPlan {
  id: string;
  name?: string;
  startMs: number;
  endMs: number;
  segments: SegmentAnalysis[];
  cameraMoves: CameraMoveDecision[];
  broll: BrollOpportunity[];
  graphics: GraphicOpportunity[];
}

/**
 * The intermediate, inspectable representation between editorial reasoning
 * and the existing rendering engine. This is what the Edit Decision Engine
 * (Claude, or a pluggable semantic provider, plus the deterministic
 * decisions/* modules) produces; the Timeline Compiler
 * (compiler/timelineCompiler.ts) turns it into a `VideoProject` using only
 * existing scene/layer/transition/effect/caption/audio primitives.
 */
export interface EditDecisionPlan {
  projectIntent: string;
  audience?: string;
  style: EditorialStyle;
  aspect: AspectRatioName;
  sourceMedia?: MediaAnalysis;
  transcript?: TranscriptAnalysis;
  /** Background music file (public/-relative path or URL) — omit if the edit has none. */
  musicSrc?: string;
  /**
   * Only set this when dialogue comes from a SEPARATE audio file rather than
   * being embedded in `sourceMedia`'s own video track (the common
   * talking-head case). Setting it makes the compiler wire up real
   * dialogue-priority ducking (src/audio/ducking.ts) against `musicSrc`.
   */
  voiceoverSrc?: string;
  scenes: SceneEditPlan[];
  cuts: CutDecision[];
  transitions: TransitionDecision[];
  effects: EffectDecision[];
  captions: CaptionDecision;
  audio: AudioDecision[];
  music?: MusicDecision;
  /** Ordered, human-readable editorial reasoning log — this is what Inspection Mode prints. */
  reasoning: string[];
}
