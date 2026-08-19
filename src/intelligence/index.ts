/**
 * The AI Editor / Director intelligence layer — see .claude/skills/remotion-video/SKILL.md
 * for the full pipeline explanation. This barrel re-exports everything;
 * import from the specific submodule paths (./media, ./semantic, ./decisions,
 * ./compiler, ./qa, ...) in Node-only tooling to avoid pulling `node:fs`
 * imports into anything that might get bundled for the browser.
 */
export * from "./types";
export { buildEditDecisionPlan } from "./buildEditDecisionPlan";
export type {
  BuildEditDecisionPlanInput,
  SceneBoundaryInput,
} from "./buildEditDecisionPlan";
export { explainEditDecisionPlan } from "./inspection";
export * from "./rules";
export * from "./style";
export * from "./decisions";
export * from "./retention";
