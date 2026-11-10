import { useAnimatedStyle } from 'react-native-reanimated';
import {
  SLIDE_IN_DISTANCE_RATIO,
  SLIDE_IN_MIN_OPACITY,
} from '../constants/animatedScrollView.constants';
import { entranceProgress } from '../helpers/entranceProgress';
import type { UseScrollItemEntranceOptions } from '../types/animatedScrollView.types';

export function useScrollItemEntrance({
  scrollY,
  index,
  itemHeight,
  viewportHeight,
  itemWidth,
  distanceRatio = SLIDE_IN_DISTANCE_RATIO,
  minOpacity = SLIDE_IN_MIN_OPACITY,
  enabled = true,
}: UseScrollItemEntranceOptions) {
  return useAnimatedStyle(() => {
    if (!enabled || itemHeight === 0 || viewportHeight === 0) {
      return {};
    }

    const progress = entranceProgress(
      scrollY.get(),
      index,
      itemHeight,
      viewportHeight
    );

    return {
      transform: [{ translateX: (1 - progress) * -(itemWidth * distanceRatio) }],
      opacity: minOpacity + (1 - minOpacity) * progress,
    };
  });
}
