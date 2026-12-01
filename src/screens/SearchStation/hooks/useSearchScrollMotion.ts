import {
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';

type SearchScrollMotion = {
  scrollY: SharedValue<number>;
  maxScrollY: SharedValue<number>;
  collapseDistance: SharedValue<number>;
  collapseOffset: SharedValue<number>;
  headerAnimatedStyle: ReturnType<typeof useAnimatedStyle>;
};

export default function useSearchScrollMotion(): SearchScrollMotion {
  const scrollY = useSharedValue(0);
  const maxScrollY = useSharedValue(0);
  const collapseDistance = useSharedValue(0);
  const collapseOffset = useSharedValue(0);

  useAnimatedReaction(
    () => ({
      scrollY: scrollY.get(),
      maxScrollY: maxScrollY.get(),
      collapseDistance: collapseDistance.get(),
    }),
    (current, previous) => {
      'worklet';
      if (previous === null) return;

      const maxScroll = Math.max(0, current.maxScrollY);
      const currentPosition = Math.min(
        Math.max(0, current.scrollY),
        maxScroll,
      );
      const previousPosition = Math.min(
        Math.max(0, previous.scrollY),
        maxScroll,
      );
      const distance = Math.max(0, current.collapseDistance);
      const nextOffset =
        collapseOffset.get() + currentPosition - previousPosition;

      collapseOffset.set(
        Math.max(0, Math.min(nextOffset, distance, currentPosition)),
      );
    },
    [collapseDistance, collapseOffset, maxScrollY, scrollY],
  );

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -collapseOffset.get() }],
  }));

  return {
    scrollY,
    maxScrollY,
    collapseDistance,
    collapseOffset,
    headerAnimatedStyle,
  };
}
