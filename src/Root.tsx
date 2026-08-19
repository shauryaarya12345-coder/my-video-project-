import "./index.css";
import { Composition } from "remotion";
import { AiEditedDemo } from "./compositions/AiEditedDemo";
import { ASPECT_RATIOS } from "./compositions/aspectRatios";
import type { AspectRatioName } from "./compositions/aspectRatios";
import { CaptionsShowcase } from "./compositions/CaptionsShowcase";
import { DemoProject } from "./compositions/DemoProject";
import { EffectsShowcase } from "./compositions/EffectsShowcase";
import {
  MainVideo,
  calculateMainVideoMetadata,
  mainVideoDefaultProps,
  mainVideoSchema,
} from "./compositions/MainVideo";
import { TextShowcase } from "./compositions/TextShowcase";
import { TransitionsShowcase } from "./compositions/TransitionsShowcase";
import { ZombiePuddleHorrorEdit } from "./compositions/ZombiePuddleHorrorEdit";
import { aiEditedDemoProject } from "./data/aiEditedDemo";
import { demoProject } from "./data/demoProject";
import { zombiePuddleHorrorEdit } from "./data/zombiePuddleHorrorEdit";
import { getProjectDurationInFrames } from "./types";

const ASPECT_COMPOSITION_IDS: { id: string; aspect: AspectRatioName }[] = [
  { id: "MainVideo-YouTube-16x9", aspect: "youtube" },
  { id: "MainVideo-Reels-9x16", aspect: "reels" },
  { id: "MainVideo-Square-1x1", aspect: "square" },
  { id: "MainVideo-Portrait-4x5", aspect: "portrait" },
];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* The main, fully data-driven composition. Change props in Studio's right-hand panel —
			    text, brand colors and aspect ratio all flow straight through to the rendered project. */}
      <Composition
        id="MainVideo"
        component={MainVideo}
        schema={mainVideoSchema}
        defaultProps={mainVideoDefaultProps}
        durationInFrames={150}
        fps={30}
        width={ASPECT_RATIOS.youtube.width}
        height={ASPECT_RATIOS.youtube.height}
        calculateMetadata={calculateMainVideoMetadata}
      />

      {/* One reusable composition preset per platform aspect ratio, pre-configured. */}
      {ASPECT_COMPOSITION_IDS.map(({ id, aspect }) => (
        <Composition
          key={id}
          id={id}
          component={MainVideo}
          schema={mainVideoSchema}
          defaultProps={{ ...mainVideoDefaultProps, aspect }}
          durationInFrames={150}
          fps={30}
          width={ASPECT_RATIOS[aspect].width}
          height={ASPECT_RATIOS[aspect].height}
          calculateMetadata={calculateMainVideoMetadata}
        />
      ))}

      {/* Reference galleries for the reusable toolkits — handy for picking a look in Studio. */}
      <Composition
        id="Showcase-Transitions"
        component={TransitionsShowcase}
        durationInFrames={462}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Showcase-Text"
        component={TextShowcase}
        durationInFrames={600}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Showcase-Captions"
        component={CaptionsShowcase}
        durationInFrames={1820}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Showcase-Effects"
        component={EffectsShowcase}
        durationInFrames={420}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Output of the AI Editor intelligence layer's own demo run — see scripts/demo-ai-edit.ts
          and .claude/skills/remotion-video/SKILL.md. Re-run `npm run ai-edit-demo` to refresh it. */}
      <Composition
        id="Showcase-AIEditPlan"
        component={AiEditedDemo}
        durationInFrames={getProjectDurationInFrames(aiEditedDemoProject)}
        fps={aiEditedDemoProject.fps}
        width={aiEditedDemoProject.width}
        height={aiEditedDemoProject.height}
      />

      {/* Self-contained local demo — zero external downloads, see src/data/demoProject.ts. */}
      <Composition
        id="Demo-Local"
        component={DemoProject}
        durationInFrames={getProjectDurationInFrames(demoProject)}
        fps={demoProject.fps}
        width={demoProject.width}
        height={demoProject.height}
      />

      {/* The zombie-in-a-puddle horror edit — see src/data/zombiePuddleHorrorEdit.ts. */}
      <Composition
        id="ZombiePuddleHorrorEdit"
        component={ZombiePuddleHorrorEdit}
        durationInFrames={getProjectDurationInFrames(zombiePuddleHorrorEdit)}
        fps={zombiePuddleHorrorEdit.fps}
        width={zombiePuddleHorrorEdit.width}
        height={zombiePuddleHorrorEdit.height}
      />
    </>
  );
};
