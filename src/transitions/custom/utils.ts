/** Deterministic pseudo-random in [0,1) so glitch/shake patterns render identically on every frame pass. */
export const pseudoRandom = (seed: number): number => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/** Triangular "burst" envelope: 0 at progress 0 and 1, peaking at 1 in the middle. */
export const burstEnvelope = (progress: number): number =>
  Math.sin(Math.min(1, Math.max(0, progress)) * Math.PI);
