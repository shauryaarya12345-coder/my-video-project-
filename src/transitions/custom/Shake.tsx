import { AbsoluteFill } from "remotion";
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";
import { burstEnvelope, pseudoRandom } from "./utils";

export type ShakeProps = {
  amplitudePx?: number;
};

const ShakePresentation: React.FC<
  TransitionPresentationComponentProps<ShakeProps>
> = ({
  children,
  presentationProgress,
  presentationDirection,
  presentationDurationInFrames,
  passedProps,
}) => {
  const { amplitudePx = 24 } = passedProps;
  const isEntering = presentationDirection === "entering";
  const opacity = isEntering ? presentationProgress : 1 - presentationProgress;
  const burst = burstEnvelope(presentationProgress);
  const frameIndex = Math.round(
    presentationProgress * presentationDurationInFrames,
  );
  const dx = (pseudoRandom(frameIndex * 3.1) - 0.5) * 2 * amplitudePx * burst;
  const dy = (pseudoRandom(frameIndex * 5.7) - 0.5) * 2 * amplitudePx * burst;
  const rotate = (pseudoRandom(frameIndex * 9.3) - 0.5) * 4 * burst;

  return (
    <AbsoluteFill style={{ opacity }}>
      <AbsoluteFill
        style={{
          transform: `translate(${dx}px, ${dy}px) rotate(${rotate}deg)`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Camera-shake impact transition — hand-held jolt synced to the cut. */
export const shake = (
  props: ShakeProps = {},
): TransitionPresentation<ShakeProps> => ({
  component: ShakePresentation,
  props,
});
