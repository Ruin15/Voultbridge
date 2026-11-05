import {
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import { SETTLE_MS } from '../../constants/navBar.constants';

type IndicatorDragAnimationProps = {
  positionX: SharedValue<number>;
  positionY: SharedValue<number>;
  indicatorScale: SharedValue<number>;
  isDragging: SharedValue<boolean>;
  trailMix: SharedValue<number>;
  indicatorSize: number;
  firstTrailSpacing: number;
  secondTrailSpacing: number;
};

export default function useIndicatorDragAnimation({
  positionX,
  positionY,
  indicatorScale,
  isDragging,
  trailMix,
  indicatorSize,
  firstTrailSpacing,
  secondTrailSpacing,
}: IndicatorDragAnimationProps) {
  const trailDirection = useSharedValue(1);

  useAnimatedReaction(
    () => positionX.get(),
    (current, previous) => {
      if (previous === null) return;
      const delta = current - previous;
      if (delta !== 0) trailDirection.set(delta > 0 ? 1 : -1);
    },
  );

  useAnimatedReaction(
    () => isDragging.get(),
    (current, previous) => {
      if (previous === null) return;
      if (current) {
        trailMix.set(1);
      } else if (previous) {
        trailMix.set(withDelay(SETTLE_MS, withTiming(0, {
          duration: SETTLE_MS,
          easing: Easing.out(Easing.cubic),
        })));
      }
    },
  );

  const firstTrailStyle = useAnimatedStyle(() => {
    const diameter = indicatorSize * indicatorScale.get();
    const opacity = trailMix.get() * 0.12;

    return {
      opacity,
      left: positionX.get() - diameter / 2 - trailDirection.get() * firstTrailSpacing,
      top: positionY.get() - diameter / 2,
      width: diameter,
      height: diameter,
      borderRadius: diameter / 2,
    };
  });

  const secondTrailStyle = useAnimatedStyle(() => {
    const diameter = indicatorSize * indicatorScale.get();
    const opacity = trailMix.get() * 0.06;

    return {
      opacity,
      left: positionX.get() - diameter / 2 - trailDirection.get() * secondTrailSpacing,
      top: positionY.get() - diameter / 2,
      width: diameter,
      height: diameter,
      borderRadius: diameter / 2,
    };
  });

  return { firstTrailStyle, secondTrailStyle };
}
