import { aiEditedDemoProject } from "../data/aiEditedDemo";
import { ProjectRenderer } from "../scenes/ProjectRenderer";

/**
 * The compiled output of the AI Editor intelligence layer's own demo run
 * (scripts/demo-ai-edit.ts) — a real EditDecisionPlan built from the sample
 * Hinglish transcript, compiled to a VideoProject and QA-checked. Re-run
 * `npm run ai-edit-demo` to regenerate src/data/aiEditedDemo.ts after
 * changing anything in src/intelligence/.
 */
export const AiEditedDemo: React.FC = () => (
  <ProjectRenderer project={aiEditedDemoProject} />
);
