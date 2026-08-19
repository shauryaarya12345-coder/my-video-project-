import type { AudioClipConfig } from "./audio";
import type {
  GradientBackgroundContent,
  SolidBackgroundContent,
} from "./content";
import type { Layer } from "./layer";

export interface Scene {
  id: string;
  name?: string;
  durationInFrames: number;
  background?: GradientBackgroundContent | SolidBackgroundContent;
  layers: Layer[];
  audio?: AudioClipConfig[];
}
