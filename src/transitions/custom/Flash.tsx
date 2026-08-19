import { AbsoluteFill } from "remotion";
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";
import { burstEnvelope } from "./utils";

export type FlashProps = {
  color?: string;
  peakOpacity?: number;
};

const FlashPresentation: React.FC<
  TransitionPresentationComponentProps<FlashProps>
> = ({
  children,
  presentationProgress,
  presentationDirection,
  passedProps,
}) => {
  const { color = "#ffffff", peakOpacity = 0.9 } = passedProps;
  const isEntering = presentationDirection === "entering";
  const opacity = isEntering ? presentationProgress : 1 - presentationProgress;
  const flashOpacity = burstEnvelope(presentationProgress) * peakOpacity;

  return (
    <AbsoluteFill style={{ opacity }}>
      <AbsoluteFill>{children}</AbsoluteFill>
      <AbsoluteFill
        style={{
          backgroundColor: color,
          opacity: flashOpacity,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

/** Punchy white/color flash at the cut point — classic high-energy creator edit transition. */
export const flash = (
  props: FlashProps = {},
): TransitionPresentation<FlashProps> => ({
  component: FlashPresentation,
  props,
});
