import { zombiePuddleHorrorEdit } from "../data/zombiePuddleHorrorEdit";
import { ProjectRenderer } from "../scenes/ProjectRenderer";

/** Horror edit of the user-supplied zombie clip — see src/data/zombiePuddleHorrorEdit.ts for the full breakdown. */
export const ZombiePuddleHorrorEdit: React.FC = () => (
  <ProjectRenderer project={zombiePuddleHorrorEdit} />
);
