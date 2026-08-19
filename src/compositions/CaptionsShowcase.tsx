import { AbsoluteFill, Sequence } from "remotion";
import { CAPTION_PRESETS } from "../captions/presets";
import { CaptionRenderer } from "../captions/CaptionRenderer";
import { sampleHinglishTranscript } from "../captions/sampleHinglishTranscript";
import { Typography } from "../text/Typography";
import type { CaptionPresetName } from "../types";

const PRESET_ORDER: CaptionPresetName[] = [
  "modernYoutube",
  "instagramReels",
  "cinematic",
  "podcast",
  "highEnergyCreator",
  "minimal",
  "kineticTypography",
];

const SLIDE_DURATION = 260;

/** Replays the sample Hinglish transcript through every caption preset, back to back. */
export const CaptionsShowcase: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000000" }}>
    {PRESET_ORDER.map((preset, i) => (
      <Sequence
        key={preset}
        from={i * SLIDE_DURATION}
        durationInFrames={SLIDE_DURATION}
        layout="none"
      >
        <AbsoluteFill
          style={{ background: "linear-gradient(160deg,#141420,#1f1a30)" }}
        >
          <div
            style={{
              position: "absolute",
              top: 40,
              left: 0,
              right: 0,
              textAlign: "center",
            }}
          >
            <Typography
              text={preset}
              style={{ color: "#888888", fontSizePx: 28 }}
            />
          </div>
          <CaptionRenderer
            track={sampleHinglishTranscript}
            style={{ ...CAPTION_PRESETS[preset] }}
          />
        </AbsoluteFill>
      </Sequence>
    ))}
  </AbsoluteFill>
);
