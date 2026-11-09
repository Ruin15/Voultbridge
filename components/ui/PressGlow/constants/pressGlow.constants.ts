export const GLOW_DEFAULT_COLOR = '#f4faff';
export const GLOW_DEFAULT_DURATION_MS = 550;
export const GLOW_REDUCED_DURATION_MS = 150;
export const GLOW_DIAMETER_RATIO = 2;

// TUNE: concentric circles fake a soft edge.
export const GLOW_LAYERS = [
  { sizeRatio: 1, opacity: 0.18 },
  { sizeRatio: 0.66, opacity: 0.22 },
  { sizeRatio: 0.33, opacity: 0.3 },
] as const;
