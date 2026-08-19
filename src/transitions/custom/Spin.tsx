import { AbsoluteFill } from "remotion";
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";

export type SpinProps = {
  rotations?: number;
  clockwise?: boolean;
};

const SpinPresentation: React.FC<
  TransitionPresentationComponentProps<SpinProps>
> = ({
  children,
  presentationProgress,
  presentationDirection,
  passedProps,
}) => {
  const { rotations = 0.5, clockwise = true } = passedProps;
  const isEntering = presentationDirection === "entering";
  const sign = clockwise ? 1 : -1;
  const angle = isEntering
    ? sign * 360 * rotations * (1 - presentationProgress)
    : -sign * 360 * rotations * presentationProgress;
  const scale = isEntering
    ? 0.3 + 0.7 * presentationProgress
    : 1 - 0.7 * presentationProgress;
  const opacity = isEntering ? presentationProgress : 1 - presentationProgress;

  return (
    <AbsoluteFill style={{ opacity }}>
      <AbsoluteFill
        style={{ transform: `rotate(${angle}deg) scale(${scale})` }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Spin transition — the incoming/outgoing scene rotates in/out while scaling. */
export const spin = (
  props: SpinProps = {},
): TransitionPresentation<SpinProps> => ({
  component: SpinPresentation,
  props,
});
