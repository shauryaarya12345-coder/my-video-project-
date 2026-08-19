import { AbsoluteFill } from "remotion";
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";
import type { Direction } from "../../types";
import { burstEnvelope } from "./utils";

export type WhipPanProps = {
  direction?: Direction;
  smearCopies?: number;
};

const AXIS: Record<Direction, "x" | "y"> = {
  left: "x",
  right: "x",
  up: "y",
  down: "y",
};
const SIGN: Record<Direction, number> = { left: -1, right: 1, up: -1, down: 1 };

const WhipPanPresentation: React.FC<
  TransitionPresentationComponentProps<WhipPanProps>
> = ({
  children,
  presentationProgress,
  presentationDirection,
  passedProps,
}) => {
  const { direction = "left", smearCopies = 5 } = passedProps;
  const isEntering = presentationDirection === "entering";
  const axis = AXIS[direction];
  const sign = SIGN[direction];
  const opacity = isEntering ? presentationProgress : 1 - presentationProgress;
  const travel = isEntering
    ? (1 - presentationProgress) * 130
    : presentationProgress * -130;
  const primaryOffset = -sign * travel;
  const blurAmount = burstEnvelope(presentationProgress) * 22;

  return (
    <AbsoluteFill style={{ opacity }}>
      {Array.from({ length: smearCopies }).map((_, i) => {
        const t = i / (smearCopies - 1 || 1);
        const trailOffset = primaryOffset * (1 - t * 0.5);
        const translate =
          axis === "x"
            ? `translateX(${trailOffset}%)`
            : `translateY(${trailOffset}%)`;
        return (
          <AbsoluteFill
            key={i}
            style={{
              transform: translate,
              opacity:
                i === smearCopies - 1
                  ? 1
                  : (0.5 * blurAmount) / 22 / smearCopies,
              filter:
                i === smearCopies - 1
                  ? undefined
                  : `blur(${blurAmount * 0.4}px)`,
            }}
          >
            {children}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

/** Whip-pan / swish transition: fast directional smear like a rapid camera pan between scenes. */
export const whipPan = (
  props: WhipPanProps = {},
): TransitionPresentation<WhipPanProps> => ({
  component: WhipPanPresentation,
  props,
});
