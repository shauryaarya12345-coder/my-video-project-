import type { PropsWithChildren } from "react";
import { AbsoluteFill } from "remotion";
import type { MaskConfig } from "../types";

const buildClipPath = (
  mask: MaskConfig,
  width: number,
  height: number,
): string | undefined => {
  const progress = mask.revealProgress ?? 1;
  const radius = mask.borderRadiusPx ?? 0;

  switch (mask.kind) {
    case "circle": {
      const maxRadius = Math.hypot(width, height) / 2;
      return `circle(${maxRadius * progress}px at 50% 50%)`;
    }
    case "rect":
    case "rounded-rect": {
      const hiddenPct = 100 * (1 - progress);
      switch (mask.direction) {
        case "right":
          return `inset(0 0 0 ${hiddenPct}% round ${radius}px)`;
        case "up":
          return `inset(${hiddenPct}% 0 0 0 round ${radius}px)`;
        case "down":
          return `inset(0 0 ${hiddenPct}% 0 round ${radius}px)`;
        case "center-out":
          return `inset(${hiddenPct / 2}% round ${radius}px)`;
        case "left":
        default:
          return `inset(0 ${hiddenPct}% 0 0 round ${radius}px)`;
      }
    }
    case "svg-path":
      return mask.path ? `path('${mask.path}')` : undefined;
    default:
      return undefined;
  }
};

/** Clip-path based mask/reveal wrapper — circle, rect wipe, or an arbitrary SVG path. */
export const Mask: React.FC<
  PropsWithChildren<{ mask?: MaskConfig; width: number; height: number }>
> = ({ mask, width, height, children }) => {
  if (!mask) return <>{children}</>;
  const clipPath = buildClipPath(mask, width, height);
  return (
    <AbsoluteFill style={{ clipPath, WebkitClipPath: clipPath }}>
      {children}
    </AbsoluteFill>
  );
};
