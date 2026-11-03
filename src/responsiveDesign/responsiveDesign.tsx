import { useMemo } from "react";
import { PixelRatio, useWindowDimensions } from "react-native";

// Generic phone width (dp) used only as a neutral reference, not your Figma size.
const REFERENCE_WIDTH = 390;

// Safety limits so the UI never gets too small or too big.
const MIN_SCALE = 0.85;
const MAX_SCALE = 1.15;

// 0 = never scale, 1 = scale fully. Lower is safer for your layout.
const DAMPING = 0.6;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export function useResponsiveUnit() {
  const { width, height } = useWindowDimensions();

  return useMemo(() => {
    const shortSide = Math.min(width, height);
    const longSide = Math.max(width, height);

    const sizeRatio = shortSide / REFERENCE_WIDTH;

    const aspect = longSide / shortSide;
    const aspectGuard = clamp(aspect / 1.9, 0.9, 1);

    const raw = sizeRatio * aspectGuard;
    const scale = clamp(1 + (raw - 1) * DAMPING, MIN_SCALE, MAX_SCALE);

    const unit = (value: number) =>
      PixelRatio.roundToNearestPixel(value * scale);

    return { scale, unit };
  }, [width, height]);
}