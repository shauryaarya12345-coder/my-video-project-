import { AbsoluteFill, useVideoConfig } from "remotion";
import { TransitionSeries } from "@remotion/transitions";
import {
  getTransitionPresentation,
  getTransitionTiming,
} from "../transitions/registry";
import { Typography } from "../text/Typography";
import type { TransitionConfig } from "../types";

const DEMO_TRANSITIONS: { label: string; config: TransitionConfig }[] = [
  { label: "Fade", config: { name: "fade", durationInFrames: 20 } },
  {
    label: "Cross Dissolve",
    config: { name: "crossDissolve", durationInFrames: 20 },
  },
  {
    label: "Slide",
    config: { name: "slide", direction: "left", durationInFrames: 20 },
  },
  { label: "Push", config: { name: "push", durationInFrames: 20 } },
  {
    label: "Zoom In / Out",
    config: { name: "zoomTransition", durationInFrames: 20 },
  },
  { label: "Blur", config: { name: "blur", durationInFrames: 20 } },
  {
    label: "Directional Blur",
    config: {
      name: "directionalBlur",
      direction: "right",
      durationInFrames: 20,
    },
  },
  {
    label: "Whip Pan",
    config: { name: "whipPan", direction: "left", durationInFrames: 16 },
  },
  { label: "Spin", config: { name: "spin", durationInFrames: 22 } },
  { label: "Glitch", config: { name: "glitch", durationInFrames: 16 } },
  { label: "RGB Split", config: { name: "rgbSplit", durationInFrames: 16 } },
  { label: "Light Leak", config: { name: "lightLeak", durationInFrames: 26 } },
  { label: "Flash", config: { name: "flash", durationInFrames: 10 } },
  { label: "Shake", config: { name: "shake", durationInFrames: 16 } },
  {
    label: "Camera Move",
    config: { name: "cameraMove", durationInFrames: 26 },
  },
  {
    label: "Circle Reveal",
    config: { name: "circleReveal", durationInFrames: 24 },
  },
  {
    label: "Wipe",
    config: { name: "wipe", direction: "left", durationInFrames: 20 },
  },
  { label: "Morph", config: { name: "morph", durationInFrames: 20 } },
  { label: "Speed Ramp", config: { name: "speedRamp", durationInFrames: 18 } },
  {
    label: "Cinematic Zoom",
    config: { name: "cinematicZoom", durationInFrames: 30 },
  },
  {
    label: "Motion Blur",
    config: { name: "motionBlur", durationInFrames: 18 },
  },
  { label: "End", config: { name: "none" } },
];

const SLIDE_DURATION = 40;
const COLORS = [
  "#7f5af0",
  "#2cb67d",
  "#ff6b6b",
  "#ffd166",
  "#118ab2",
  "#ef476f",
  "#06d6a0",
];

const Slide: React.FC<{ index: number; label: string }> = ({
  index,
  label,
}) => (
  <AbsoluteFill
    style={{
      backgroundColor: COLORS[index % COLORS.length],
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <Typography
      text={`${index + 1}. ${label}`}
      style={{ color: "#ffffff", fontSizePx: 56, fontWeight: 800 }}
    />
  </AbsoluteFill>
);

/** Scrub through every transition preset in the system, back to back. */
export const TransitionsShowcase: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <TransitionSeries>
      {DEMO_TRANSITIONS.flatMap(({ label, config }, i) => {
        const nodes = [
          <TransitionSeries.Sequence
            key={`slide-${i}`}
            durationInFrames={SLIDE_DURATION}
          >
            <Slide index={i} label={label} />
          </TransitionSeries.Sequence>,
        ];
        if (i < DEMO_TRANSITIONS.length - 1) {
          nodes.push(
            <TransitionSeries.Transition
              key={`transition-${i}`}
              presentation={getTransitionPresentation(config, {
                width,
                height,
              })}
              timing={getTransitionTiming(config)}
            />,
          );
        }
        return nodes;
      })}
    </TransitionSeries>
  );
};
