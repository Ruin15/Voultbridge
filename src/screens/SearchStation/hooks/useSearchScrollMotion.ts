import {
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import {
  SEARCH_STATION_LAYOUT,
} from '../constants/searchStation.constants';

type SearchScrollMotionOptions = {
  headerHeight: number;
  unit: (value: number) => number;
};

type SearchScrollMotion = {
  scrollY: SharedValue<number>;
  headerAnimatedStyle: ReturnType<typeof useAnimatedStyle>;
};

export default function useSearchScrollMotion({
  headerHeight,
  unit,
}: SearchScrollMotionOptions): SearchScrollMotion {
  const scrollY = useSharedValue(0);
  const headerProgress = useSharedValue(0);
  const accumulatedMovement = useSharedValue(0);
  const lastDirection = useSharedValue(0);
  const isHidden = useSharedValue(false);
  const directionThreshold = unit(
    SEARCH_STATION_LAYOUT.scrollDirectionThreshold,
  );
  const topRevealThreshold = unit(SEARCH_STATION_LAYOUT.topRevealThreshold);
  const animationDuration = SEARCH_STATION_LAYOUT.headerAnimationDurationMs;

  useAnimatedReaction(
    () => scrollY.get(),
    (current, previous) => {
      'worklet';
      if (previous === null) return;

      const delta = current - previous;
      if (delta === 0) return;

      if (
        current <= topRevealThreshold &&
        delta < 0 &&
        isHidden.get()
      ) {
        isHidden.set(false);
        accumulatedMovement.set(0);
        headerProgress.set(
          withTiming(0, {
            duration: animationDuration,
            easing: Easing.out(Easing.cubic),
          }),
        );
        return;
      }

      const direction = delta > 0 ? 1 : -1;
      if (lastDirection.get() !== direction) {
        lastDirection.set(direction);
        accumulatedMovement.set(0);
      }

      const movement = accumulatedMovement.get() + Math.abs(delta);
      accumulatedMovement.set(movement);
      if (movement < directionThreshold) return;

      accumulatedMovement.set(0);
      const shouldHide = direction > 0;
      if (isHidden.get() === shouldHide) return;

      isHidden.set(shouldHide);
      headerProgress.set(
        withTiming(shouldHide ? 1 : 0, {
          duration: animationDuration,
          easing: Easing.out(Easing.cubic),
        }),
      );
    },
    [animationDuration, directionThreshold, topRevealThreshold],
  );

  const headerAnimatedStyle = useAnimatedStyle(
    () => ({
      opacity: 1 - headerProgress.get(),
      transform: [{ translateY: -headerHeight * headerProgress.get() }],
    }),
    [headerHeight],
  );

  return { scrollY, headerAnimatedStyle };
}
