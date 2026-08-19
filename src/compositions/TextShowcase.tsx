import { AbsoluteFill, Sequence } from "remotion";
import { TEXT_ANIMATION_PRESETS } from "../presets/textAnimationPresets";
import { AnimatedText } from "../text/AnimatedText";
import type { TextPresetName } from "../types";

const PRESET_ORDER: TextPresetName[] = [
  "cinematic",
  "minimal",
  "modern",
  "social",
  "youtube",
  "documentary",
  "musicVideo",
  "podcast",
  "news",
  "highEnergy",
  "luxury",
  "horror",
];

const BG_FOR: Record<TextPresetName, string> = {
  cinematic: "#141414",
  minimal: "#f5f5f5",
  modern: "#1a1a2e",
  social: "#ff5e78",
  youtube: "#111111",
  documentary: "#22303c",
  musicVideo: "#0d0221",
  podcast: "#20232a",
  news: "#0f0f0f",
  highEnergy: "#111111",
  luxury: "#0c0c0c",
  horror: "#0a0000",
};

const SLIDE_DURATION = 50;

/** Cycles through every typography preset, each with a kinetic word reveal. */
export const TextShowcase: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000000" }}>
    {PRESET_ORDER.map((preset, i) => (
      <Sequence
        key={preset}
        from={i * SLIDE_DURATION}
        durationInFrames={SLIDE_DURATION}
        layout="none"
      >
        <AbsoluteFill
          style={{
            backgroundColor: BG_FOR[preset],
            alignItems: "center",
            justifyContent: "center",
            padding: 80,
          }}
        >
          <AnimatedText
            text={preset.toUpperCase()}
            preset={preset}
            animation={TEXT_ANIMATION_PRESETS.kineticPop}
            durationInFrames={SLIDE_DURATION}
          />
        </AbsoluteFill>
      </Sequence>
    ))}
  </AbsoluteFill>
);
