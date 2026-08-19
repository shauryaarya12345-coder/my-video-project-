import { zColor } from "@remotion/zod-types";
import { z } from "zod";
import type { CalculateMetadataFunction } from "remotion";
import {
  DEFAULT_EXAMPLE_PROJECT_OPTIONS,
  createExampleProject,
} from "../data/exampleProject";
import { ProjectRenderer } from "../scenes/ProjectRenderer";
import { getProjectDurationInFrames } from "../types";

export const mainVideoSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  brandColorPrimary: zColor(),
  brandColorSecondary: zColor(),
  aspect: z.enum(["youtube", "reels", "square", "portrait"]),
});

export type MainVideoProps = z.infer<typeof mainVideoSchema>;

export const mainVideoDefaultProps: MainVideoProps =
  DEFAULT_EXAMPLE_PROJECT_OPTIONS;

/** Recomputes duration/fps/width/height straight from the generated project whenever Studio props change. */
export const calculateMainVideoMetadata: CalculateMetadataFunction<
  MainVideoProps
> = ({ props }) => {
  const project = createExampleProject(props);
  return {
    durationInFrames: getProjectDurationInFrames(project),
    fps: project.fps,
    width: project.width,
    height: project.height,
  };
};

/** The main, fully data-driven demo composition — edit props in Studio to see the whole system react live. */
export const MainVideo: React.FC<MainVideoProps> = (props) => {
  const project = createExampleProject(props);
  return <ProjectRenderer project={project} />;
};
