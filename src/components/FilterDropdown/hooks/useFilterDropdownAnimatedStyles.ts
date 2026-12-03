import {
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';
import type {
  FilterDropdownTriggerBounds,
  FilterDropdownViewportBounds,
} from '../types/filterDropdown.types';

export default function useFilterDropdownAnimatedStyles(
  triggerBounds: FilterDropdownTriggerBounds | null,
  viewport: FilterDropdownViewportBounds | null,
  backdropProgress: SharedValue<number>,
  sheetProgress: SharedValue<number>,
  dragOffset: SharedValue<number>,
  sheetHeight: SharedValue<number>,
) {
  const backdropAnimatedStyle = useAnimatedStyle(() => {
    const progress = backdropProgress.get();
    if (!triggerBounds || !viewport) {
      return { opacity: 0, width: 0, height: 0 };
    }

    const centerX =
      triggerBounds.x - viewport.x + triggerBounds.width / 2;
    const centerY =
      triggerBounds.y - viewport.y + triggerBounds.height / 2;
    const startDiameter = Math.max(
      triggerBounds.width,
      triggerBounds.height,
    );
    const farthestX = Math.max(centerX, viewport.width - centerX);
    const farthestY = Math.max(centerY, viewport.height - centerY);
    const endDiameter = Math.max(
      startDiameter,
      2 * Math.hypot(farthestX, farthestY),
    );
    const diameter =
      startDiameter + (endDiameter - startDiameter) * progress;
    return {
      left: centerX - diameter / 2,
      top: centerY - diameter / 2,
      width: diameter,
      height: diameter,
      borderRadius: diameter / 2,
      opacity: progress,
    };
  }, [triggerBounds, viewport]);

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    opacity: viewport ? 1 : 0,
    height:
      sheetHeight.get() > 0
        ? Math.max(0, sheetHeight.get() - dragOffset.get())
        : undefined,
    transform: [
      { translateY: (viewport?.height ?? 0) * (1 - sheetProgress.get()) },
    ],
  }), [viewport]);

  return { backdropAnimatedStyle, sheetAnimatedStyle };
}
