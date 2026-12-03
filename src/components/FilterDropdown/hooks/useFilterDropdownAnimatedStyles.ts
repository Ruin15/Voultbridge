import {
  useAnimatedProps,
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
  isClosing: SharedValue<boolean>,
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

  const sheetAnimatedStyle = useAnimatedStyle(
    () => ({
      opacity: viewport ? 1 : 0,
      transform: [
        {
          translateY:
            (viewport?.height ?? 0) * (1 - sheetProgress.get()) +
            dragOffset.get(),
        },
      ],
    }),
    [viewport],
  );
  const sheetAnimatedProps = useAnimatedProps(() => {
    const pointerEvents: 'none' | 'auto' = isClosing.get() ? 'none' : 'auto';
    return { pointerEvents };
  });

  return { backdropAnimatedStyle, sheetAnimatedProps, sheetAnimatedStyle };
}
