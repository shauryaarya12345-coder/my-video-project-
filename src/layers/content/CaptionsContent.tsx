import { CaptionRenderer } from "../../captions/CaptionRenderer";
import type { CaptionsContent, CaptionTrack } from "../../types";

export const CaptionsContentRenderer: React.FC<{
  content: CaptionsContent;
  captionTracks: CaptionTrack[];
}> = ({ content, captionTracks }) => {
  const track = captionTracks.find((t) => t.id === content.captionTrackId);
  if (!track) return null;
  return <CaptionRenderer track={track} style={content.style} />;
};
