import { AbsoluteFill } from "remotion";
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";
import type { Direction } from "../../types";
import { burstEnvelope } from "./utils";

export type DirectionalBlurProps = {
  direction?: Direction;
  maxBlurPx?: number;
  travelPx?: number;
};

const AXIS: Record<Direction, "x" | "y"> = {
  left: "x",
  right: "x",
  up: "y",
  down: "y",
};
const SIGN: Record<Direction, number> = { left: 1, right: -1, up: 1, down: -1 };

/** CSS-only directional-blur / motion-blur presentation (no WebGL dependency). */
const DirectionalBlurPresentation: React.FC<
  TransitionPresentationComponentProps<DirectionalBlurProps>
> = ({
  children,
  presentationProgress,
  presentationDirection,
  passedProps,
}) => {
  const { direction = "left", maxBlurPx = 18, travelPx = 60 } = passedProps;
  const isEntering = presentationDirection === "entering";
  const opacity = isEntering ? presentationProgress : 1 - presentationProgress;
  const burst = burstEnvelope(presentationProgress);
  const axis = AXIS[direction];
  const sign = SIGN[direction];
  const translate = sign * burst * travelPx * (isEntering ? -1 : 1);

  return (
    <AbsoluteFill style={{ opacity }}>
      <AbsoluteFill
        style={{
          transform:
            axis === "x"
              ? `translateX(${translate}px)`
              : `translateY(${translate}px)`,
          filter: `blur(${burst * maxBlurPx}px)`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Blur / motion-blur / directional-blur transition, implemented purely with CSS filters. */
export const directionalBlur = (
  props: DirectionalBlurProps = {},
): TransitionPresentation<DirectionalBlurProps> => ({
  component: DirectionalBlurPresentation,
  props,
});
