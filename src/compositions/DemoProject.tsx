import { demoProject } from "../data/demoProject";
import { ProjectRenderer } from "../scenes/ProjectRenderer";

/** Self-contained local demo — see src/data/demoProject.ts for what it proves and why. */
export const DemoProject: React.FC = () => (
  <ProjectRenderer project={demoProject} />
);
