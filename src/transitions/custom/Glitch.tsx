import { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";
import { RGB_FILTER_IDS, RgbChannelFilters } from "./RgbChannelFilters";
import { burstEnvelope, pseudoRandom } from "./utils";

export type GlitchProps = {
  intensity?: number;
  sliceCount?: number;
};

const GlitchPresentation: React.FC<
  TransitionPresentationComponentProps<GlitchProps>
> = ({
  children,
  presentationProgress,
  presentationDirection,
  passedProps,
}) => {
  const { intensity = 0.6, sliceCount = 7 } = passedProps;
  const isEntering = presentationDirection === "entering";
  const burst = burstEnvelope(presentationProgress);
  const opacity = isEntering ? presentationProgress : 1 - presentationProgress;

  const slices = useMemo(
    () =>
      Array.from({ length: sliceCount }).map((_, i) => ({
        topPct: (i / sliceCount) * 100,
        heightPct: 100 / sliceCount,
        seed: i * 7.31,
      })),
    [sliceCount],
  );

  return (
    <AbsoluteFill style={{ opacity }}>
      <RgbChannelFilters />
      <AbsoluteFill>{children}</AbsoluteFill>
      {burst > 0.04 &&
        slices.map((slice, i) => {
          const jitter =
            (pseudoRandom(slice.seed + Math.floor(presentationProgress * 40)) -
              0.5) *
            2;
          const xOffset = jitter * 70 * intensity * burst;
          const channel =
            i % 3 === 0
              ? RGB_FILTER_IDS.red
              : i % 3 === 1
                ? RGB_FILTER_IDS.blue
                : null;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                top: `${slice.topPct}%`,
                left: 0,
                width: "100%",
                height: `${slice.heightPct}%`,
                overflow: "hidden",
                transform: `translateX(${xOffset}px)`,
                filter: channel ? `url(#${channel})` : undefined,
                mixBlendMode: channel ? "screen" : "normal",
                opacity: 0.85 * burst,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: `-${slice.topPct}%`,
                  left: 0,
                  width: "100%",
                  height: `${(100 / slice.heightPct) * 100}%`,
                }}
              >
                {children}
              </div>
            </div>
          );
        })}
    </AbsoluteFill>
  );
};

/** Digital-glitch scene transition: RGB-split slices jitter horizontally at the cut, then settle. */
export const glitch = (
  props: GlitchProps = {},
): TransitionPresentation<GlitchProps> => ({
  component: GlitchPresentation,
  props,
});
