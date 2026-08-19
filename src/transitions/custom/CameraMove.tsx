import { AbsoluteFill } from "remotion";
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";

export type CameraMoveProps = {
  startScale?: number;
  endScale?: number;
  panPx?: number;
};

const CameraMovePresentation: React.FC<
  TransitionPresentationComponentProps<CameraMoveProps>
> = ({
  children,
  presentationProgress,
  presentationDirection,
  passedProps,
}) => {
  const { startScale = 1.15, endScale = 1, panPx = 40 } = passedProps;
  const isEntering = presentationDirection === "entering";
  const opacity = isEntering ? presentationProgress : 1 - presentationProgress;
  const scale = isEntering
    ? startScale + (endScale - startScale) * presentationProgress
    : endScale + (startScale - endScale) * presentationProgress;
  const pan = isEntering
    ? (1 - presentationProgress) * panPx
    : -presentationProgress * panPx;

  return (
    <AbsoluteFill style={{ opacity }}>
      <AbsoluteFill
        style={{ transform: `scale(${scale}) translateX(${pan}px)` }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Cinematic dolly/pan camera-move transition — subtle push with a lateral drift. */
export const cameraMove = (
  props: CameraMoveProps = {},
): TransitionPresentation<CameraMoveProps> => ({
  component: CameraMovePresentation,
  props,
});
