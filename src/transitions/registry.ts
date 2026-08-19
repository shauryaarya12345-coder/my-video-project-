import { Easing } from "remotion";
import {
  crossZoom,
  dreamyZoom,
  filmBurn,
  linearBlur,
  linearTiming,
  pushCut,
  springTiming,
} from "@remotion/transitions";
import type {
  TransitionPresentation,
  TransitionTiming,
} from "@remotion/transitions";
import { clockWipe } from "@remotion/transitions/clock-wipe";
import { crosswarp } from "@remotion/transitions/crosswarp";
import { dissolve } from "@remotion/transitions/dissolve";
import { fade } from "@remotion/transitions/fade";
import { iris } from "@remotion/transitions/iris";
import { none } from "@remotion/transitions/none";
import { slide } from "@remotion/transitions/slide";
import type { SlideDirection } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import type { WipeDirection } from "@remotion/transitions/wipe";
import { zoomBlur } from "@remotion/transitions/zoom-blur";
import { zoomInOut } from "@remotion/transitions/zoom-in-out";
import { resolveEasing } from "../motion/easings";
import { isSpring, resolveSpringConfig } from "../motion/springs";
import type { Direction, TransitionConfig } from "../types";
import { cameraMove } from "./custom/CameraMove";
import { directionalBlur } from "./custom/DirectionalBlur";
import { flash } from "./custom/Flash";
import { glitch } from "./custom/Glitch";
import { rgbSplitTransition } from "./custom/RgbSplitTransition";
import { shake } from "./custom/Shake";
import { spin } from "./custom/Spin";
import { whipPan } from "./custom/WhipPan";

/** "left"/"right"/"up"/"down" describes the direction of on-screen motion, not the library's origin-side vocabulary. */
const SLIDE_DIRECTION: Record<Direction, SlideDirection> = {
  left: "from-right",
  right: "from-left",
  up: "from-bottom",
  down: "from-top",
};

const WIPE_DIRECTION: Record<Direction, WipeDirection> = {
  left: "from-left",
  right: "from-right",
  up: "from-top",
  down: "from-bottom",
};

const DEFAULT_DURATION = 24;

/**
 * Resolves a reusable, config-driven TransitionConfig into a concrete
 * @remotion/transitions presentation. Built-in library presentations cover
 * fade/slide/wipe/iris/zoom/blur/dissolve/film-burn; the rest are custom
 * CSS-based presentations in ./custom.
 */
export const getTransitionPresentation = (
  config: TransitionConfig,
  compSize: { width: number; height: number },
  // `any` here is deliberate: each branch returns a differently-shaped
  // TransitionPresentation<...> (its own presentation-props type), and the
  // caller (TransitionSeries.Transition) is itself generic over that shape —
  // a shared Record<string, unknown> return type doesn't unify across them
  // because component prop types are contravariant.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): TransitionPresentation<any> => {
  const intensity = config.intensity ?? 0.6;
  const direction = config.direction ?? "left";

  switch (config.name) {
    case "fade":
      return fade();
    case "crossDissolve":
      return dissolve({ intensity: 0.4 + intensity * 0.6 });
    case "slide":
      return slide({ direction: SLIDE_DIRECTION[direction] });
    case "push":
      return pushCut({});
    case "zoomIn":
    case "zoomOut":
      return zoomInOut({});
    case "zoomTransition":
      return crossZoom({ strength: intensity });
    case "blur":
      return linearBlur({ intensity: 0.5 + intensity * 2 });
    case "directionalBlur":
      return directionalBlur({ direction, maxBlurPx: 10 + intensity * 30 });
    case "whipPan":
      return whipPan({ direction });
    case "spin":
      return spin({ rotations: 0.4 + intensity * 0.6 });
    case "glitch":
      return glitch({ intensity });
    case "rgbSplit":
      return rgbSplitTransition({ maxOffsetPx: 10 + intensity * 40 });
    case "lightLeak":
      return filmBurn({});
    case "flash":
      return flash({ peakOpacity: 0.5 + intensity * 0.5 });
    case "shake":
      return shake({ amplitudePx: 10 + intensity * 40 });
    case "cameraMove":
      return cameraMove({});
    case "maskReveal":
    case "circleReveal":
      return iris({ width: compSize.width, height: compSize.height });
    case "wipe":
      return wipe({ direction: WIPE_DIRECTION[direction] });
    case "morph":
      return crosswarp({});
    case "speedRamp":
      return zoomBlur({ rotation: 6 + intensity * 10 });
    case "cinematicZoom":
      return dreamyZoom({ scale: 1.2 + intensity * 0.6, rotation: 2 });
    case "motionBlur":
      return zoomBlur({ rotation: 2 + intensity * 4 });
    case "none":
    default:
      return none();
  }
};

/** clockWipe needs explicit component wiring (not part of the name-driven switch) — exposed for direct use. */
export const clockWipeTransition = (compSize: {
  width: number;
  height: number;
}) => clockWipe({ width: compSize.width, height: compSize.height });

export const getTransitionTiming = (
  config: TransitionConfig,
): TransitionTiming => {
  const durationInFrames = config.durationInFrames ?? DEFAULT_DURATION;

  if (config.springy || isSpring(config.easing)) {
    return springTiming({
      config: resolveSpringConfig(
        isSpring(config.easing) ? config.easing : undefined,
      ),
      durationInFrames,
    });
  }

  if (config.name === "speedRamp") {
    return linearTiming({
      durationInFrames,
      easing: Easing.bezier(0.85, 0, 0.15, 1),
    });
  }

  const easingName =
    typeof config.easing === "string" ? config.easing : "easeInOut";
  return linearTiming({ durationInFrames, easing: resolveEasing(easingName) });
};
