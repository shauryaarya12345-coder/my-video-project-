import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { EffectStack } from "../effects";
import {
  resolveBaseTransform,
  transformToCss,
  useLayerTransform,
} from "../motion/useLayerTransform";
import type { CaptionTrack, Layer } from "../types";
import { Mask } from "./Mask";
import { CaptionsContentRenderer } from "./content/CaptionsContent";
import { GradientBackgroundRenderer } from "./content/GradientBackground";
import { ImageContentRenderer } from "./content/ImageContent";
import { ShapeContentRenderer } from "./content/ShapeContent";
import { SolidBackgroundRenderer } from "./content/SolidBackground";
import { SvgContentRenderer } from "./content/SvgContent";
import { TextContentRenderer } from "./content/TextContent";
import { VideoContentRenderer } from "./content/VideoContent";

const FULL_BLEED_TYPES = new Set([
  "gradientBackground",
  "solidBackground",
  "video",
  "image",
]);

const LayerContent: React.FC<{
  layer: Layer;
  durationInFrames: number;
  captionTracks: CaptionTrack[];
}> = ({ layer, durationInFrames, captionTracks }) => {
  const { content } = layer;
  switch (content.type) {
    case "text":
      return (
        <TextContentRenderer
          content={content}
          durationInFrames={durationInFrames}
        />
      );
    case "image":
      return <ImageContentRenderer content={content} />;
    case "video":
      return <VideoContentRenderer content={content} />;
    case "shape":
      return <ShapeContentRenderer content={content} />;
    case "svg":
      return <SvgContentRenderer content={content} />;
    case "gradientBackground":
      return <GradientBackgroundRenderer content={content} />;
    case "solidBackground":
      return <SolidBackgroundRenderer content={content} />;
    case "captions":
      return (
        <CaptionsContentRenderer
          content={content}
          captionTracks={captionTracks}
        />
      );
    case "group":
      return (
        <>
          {content.children.map((child) => (
            <LayerRenderer
              key={child.id}
              layer={child}
              sceneDurationInFrames={durationInFrames}
              captionTracks={captionTracks}
            />
          ))}
        </>
      );
    default:
      return null;
  }
};

export interface LayerRendererProps {
  layer: Layer;
  sceneDurationInFrames: number;
  captionTracks: CaptionTrack[];
}

const AnimatedLayerBody: React.FC<{
  layer: Layer;
  durationInFrames: number;
  captionTracks: CaptionTrack[];
}> = ({ layer, durationInFrames, captionTracks }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const base = resolveBaseTransform(layer.transform, width, height);
  const transform = useLayerTransform({
    base,
    animation: layer.animation,
    localFrame: frame,
    durationInFrames,
    fps,
    compWidth: width,
    compHeight: height,
  });

  const isFullBleed = FULL_BLEED_TYPES.has(layer.content.type);

  const inner = (
    <div
      style={{
        ...transformToCss(transform),
        width: isFullBleed ? "100%" : undefined,
        height: isFullBleed ? "100%" : undefined,
        mixBlendMode: layer.blendMode,
      }}
    >
      <LayerContent
        layer={layer}
        durationInFrames={durationInFrames}
        captionTracks={captionTracks}
      />
    </div>
  );

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <EffectStack effects={layer.effects}>
        <Mask mask={layer.mask} width={width} height={height}>
          {inner}
        </Mask>
      </EffectStack>
    </AbsoluteFill>
  );
};

/** Renders one Layer: timing (Sequence), transform/entrance/exit/loop animation, effects stack, mask, blend mode. */
export const LayerRenderer: React.FC<LayerRendererProps> = ({
  layer,
  sceneDurationInFrames,
  captionTracks,
}) => {
  if (layer.hidden) return null;
  const startFrame = layer.startFrame ?? 0;
  const durationInFrames =
    layer.durationInFrames ?? Math.max(1, sceneDurationInFrames - startFrame);

  return (
    <Sequence
      from={startFrame}
      durationInFrames={durationInFrames}
      layout="none"
      name={layer.name ?? layer.id}
    >
      <AnimatedLayerBody
        layer={layer}
        durationInFrames={durationInFrames}
        captionTracks={captionTracks}
      />
    </Sequence>
  );
};
