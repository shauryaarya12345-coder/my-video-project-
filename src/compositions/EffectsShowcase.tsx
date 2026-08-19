import { Circle } from "@remotion/shapes";
import { AbsoluteFill, Sequence } from "remotion";
import { EffectStack } from "../effects";
import { EFFECT_PRESETS } from "../presets/effectPresets";
import { Typography } from "../text/Typography";

const SLIDE_DURATION = 60;
const NAMES = Object.keys(EFFECT_PRESETS) as (keyof typeof EFFECT_PRESETS)[];

const Base: React.FC<{ label: string }> = ({ label }) => (
  <AbsoluteFill
    style={{
      background: "linear-gradient(135deg,#3a1c71,#d76d77,#ffaf7b)",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <Circle radius={160} fill="none" stroke="#ffffff" strokeWidth={4} />
    <div style={{ position: "absolute" }}>
      <Typography
        text={label}
        style={{ color: "#ffffff", fontSizePx: 44, fontWeight: 800 }}
      />
    </div>
  </AbsoluteFill>
);

/** Cycles through every reusable effect-stack preset over the same base scene. */
export const EffectsShowcase: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000000" }}>
    {NAMES.map((name, i) => (
      <Sequence
        key={name}
        from={i * SLIDE_DURATION}
        durationInFrames={SLIDE_DURATION}
        layout="none"
      >
        <EffectStack effects={EFFECT_PRESETS[name]}>
          <Base label={name} />
        </EffectStack>
      </Sequence>
    ))}
  </AbsoluteFill>
);
