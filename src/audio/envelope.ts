/** Linear fade-in/fade-out envelope, 0-1, for a clip of `durationInFrames` at `localFrame`. */
export const computeFadeVolume = (
  localFrame: number,
  durationInFrames: number,
  fadeInFrames = 0,
  fadeOutFrames = 0,
): number => {
  let volume = 1;
  if (fadeInFrames > 0 && localFrame < fadeInFrames) {
    volume = Math.min(volume, localFrame / fadeInFrames);
  }
  const framesFromEnd = durationInFrames - localFrame;
  if (fadeOutFrames > 0 && framesFromEnd < fadeOutFrames) {
    volume = Math.min(volume, framesFromEnd / fadeOutFrames);
  }
  return Math.max(0, Math.min(1, volume));
};
