export const GLOW_DEFAULT_COLOR = '#fdfdfd';
export const GLOW_DEFAULT_DURATION_MS = 5000;
export const GLOW_REDUCED_DURATION_MS = 10;
export const GLOW_DIAMETER_RATIO = 2;

// TUNE: concentric circles fake a soft edge.
export const GLOW_LAYERS = [
  { sizeRatio: 1, opacity: 0.18 },
  { sizeRatio: 0.66, opacity: 0.22 },
] as const;
