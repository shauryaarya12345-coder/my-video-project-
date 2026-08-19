import { Easing as RemotionEasing } from "remotion";
import type { EasingName } from "../types";

export type EasingFn = (input: number) => number;

/** Resolves a friendly easing name to a Remotion/CSS-cubic-bezier-compatible function. */
export const resolveEasing = (name: EasingName = "easeInOut"): EasingFn => {
  switch (name) {
    case "linear":
      return RemotionEasing.linear;
    case "easeIn":
      return RemotionEasing.in(RemotionEasing.ease);
    case "easeOut":
      return RemotionEasing.out(RemotionEasing.ease);
    case "easeInOut":
      return RemotionEasing.inOut(RemotionEasing.ease);
    case "easeInCubic":
      return RemotionEasing.in(RemotionEasing.cubic);
    case "easeOutCubic":
      return RemotionEasing.out(RemotionEasing.cubic);
    case "easeInOutCubic":
      return RemotionEasing.inOut(RemotionEasing.cubic);
    case "easeInQuart":
      return RemotionEasing.in(RemotionEasing.quad);
    case "easeOutQuart":
      return RemotionEasing.out(RemotionEasing.quad);
    case "easeOutBack":
      return RemotionEasing.out(RemotionEasing.back(1.7));
    case "easeInBack":
      return RemotionEasing.in(RemotionEasing.back(1.7));
    case "easeOutElastic":
      return RemotionEasing.out(RemotionEasing.elastic(1.2));
    case "easeOutBounce":
      return RemotionEasing.out(RemotionEasing.bounce);
    case "easeOutExpo":
      return RemotionEasing.out(RemotionEasing.exp);
    case "easeInExpo":
      return RemotionEasing.in(RemotionEasing.exp);
    default:
      return RemotionEasing.inOut(RemotionEasing.ease);
  }
};
