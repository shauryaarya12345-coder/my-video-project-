import { useMemo } from "react";
import type { PropsWithChildren } from "react";
import { AbsoluteFill, random } from "remotion";
import type { SharpenEffectConfig } from "../types";

/** Sharpen via an SVG feConvolveMatrix unsharp-mask kernel — the closest reliable browser equivalent. */
export const Sharpen: React.FC<
  PropsWithChildren<{ config: SharpenEffectConfig }>
> = ({ config, children }) => {
  const { amount = 0.4 } = config;
  // Only used to give this instance's <filter> a unique DOM id — true randomness is fine (random(null)).
  const filterId = useMemo(
    () => `sharpen-${random(null).toString(36).slice(2)}`,
    [],
  );
  const center = 1 + 4 * amount;
  const side = -amount;

  return (
    <AbsoluteFill style={{ filter: `url(#${filterId})` }}>
      <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
        <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
          <feConvolveMatrix
            order={3}
            kernelMatrix={`0 ${side} 0 ${side} ${center} ${side} 0 ${side} 0`}
            preserveAlpha
          />
        </filter>
      </svg>
      {children}
    </AbsoluteFill>
  );
};
