import type { PropsWithChildren } from "react";
import { AbsoluteFill } from "remotion";
import {
  RGB_FILTER_IDS,
  RgbChannelFilters,
} from "../transitions/custom/RgbChannelFilters";
import type { RgbSplitEffectConfig } from "../types";

/** Static chromatic-aberration / RGB-channel-split look, held at a constant offset. */
export const RgbSplit: React.FC<
  PropsWithChildren<{ config: RgbSplitEffectConfig }>
> = ({ config, children }) => {
  const { offsetPx = 4, angleDeg = 0 } = config;
  const rad = (angleDeg * Math.PI) / 180;
  const dx = Math.cos(rad) * offsetPx;
  const dy = Math.sin(rad) * offsetPx;

  return (
    <AbsoluteFill>
      <RgbChannelFilters />
      <AbsoluteFill
        style={{
          mixBlendMode: "screen",
          filter: `url(#${RGB_FILTER_IDS.red})`,
          transform: `translate(${-dx}px, ${-dy}px)`,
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
          transform: `translate(${dx}px, ${dy}px)`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
