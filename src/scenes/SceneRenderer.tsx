import { AbsoluteFill } from "remotion";
import { AudioMixer } from "../audio/AudioMixer";
import { GradientBackgroundRenderer } from "../layers/content/GradientBackground";
import { SolidBackgroundRenderer } from "../layers/content/SolidBackground";
import { LayerRenderer } from "../layers/LayerRenderer";
import type { CaptionTrack, Scene } from "../types";

/** Renders one Scene: background, z-ordered layers, and any scene-local audio (sfx). */
export const SceneRenderer: React.FC<{
  scene: Scene;
  captionTracks: CaptionTrack[];
}> = ({ scene, captionTracks }) => {
  const sortedLayers = [...scene.layers].sort(
    (a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0),
  );

  return (
    <AbsoluteFill>
      {scene.background?.type === "gradientBackground" && (
        <GradientBackgroundRenderer content={scene.background} />
      )}
      {scene.background?.type === "solidBackground" && (
        <SolidBackgroundRenderer content={scene.background} />
      )}
      {sortedLayers.map((layer) => (
        <LayerRenderer
          key={layer.id}
          layer={layer}
          sceneDurationInFrames={scene.durationInFrames}
          captionTracks={captionTracks}
        />
      ))}
      {scene.audio && scene.audio.length > 0 && (
        <AudioMixer clips={scene.audio} />
      )}
    </AbsoluteFill>
  );
};
