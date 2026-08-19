import { AbsoluteFill } from "remotion";
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";
import { RGB_FILTER_IDS, RgbChannelFilters } from "./RgbChannelFilters";
import { burstEnvelope } from "./utils";

export type RgbSplitTransitionProps = {
  maxOffsetPx?: number;
};

const RgbSplitPresentation: React.FC<
  TransitionPresentationComponentProps<RgbSplitTransitionProps>
> = ({
  children,
  presentationProgress,
  presentationDirection,
  passedProps,
}) => {
  const { maxOffsetPx = 26 } = passedProps;
  const isEntering = presentationDirection === "entering";
  const opacity = isEntering ? presentationProgress : 1 - presentationProgress;
  const offset = burstEnvelope(presentationProgress) * maxOffsetPx;

  return (
    <AbsoluteFill style={{ opacity }}>
      <RgbChannelFilters />
      <AbsoluteFill
        style={{
          mixBlendMode: "screen",
          filter: `url(#${RGB_FILTER_IDS.red})`,
          transform: `translateX(${-offset}px)`,
        }}
      >
        {children}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          mixBlendMode: "screen",
          filter: `url(#${RGB_FILTER_IDS.green})`,
        }}
      >
        {children}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          mixBlendMode: "screen",
          filter: `url(#${RGB_FILTER_IDS.blue})`,
          transform: `translateX(${offset}px)`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Chromatic-aberration style scene transition: R/G/B channels split apart at the cut, then converge. */
export const rgbSplitTransition = (
  props: RgbSplitTransitionProps = {},
): TransitionPresentation<RgbSplitTransitionProps> => ({
  component: RgbSplitPresentation,
  props,
});
