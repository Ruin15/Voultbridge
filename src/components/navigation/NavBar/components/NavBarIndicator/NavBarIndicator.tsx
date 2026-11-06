import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import useIndicatorDragAnimation from './useIndicatorDragAnimation';

type NavBarIndicatorProps = {
  positionX: SharedValue<number>;
  positionY: SharedValue<number>;
  indicatorScale: SharedValue<number>;
  isDragging: SharedValue<boolean>;
  trailMix: SharedValue<number>;
  indicatorSize: number;
  tabCentersReady: boolean;
  firstTrailSpacing: number;
  secondTrailSpacing: number;
  color: string;
};

export default function NavBarIndicator({
  positionX,
  positionY,
  indicatorScale,
  isDragging,
  trailMix,
  indicatorSize,
  tabCentersReady,
  firstTrailSpacing,
  secondTrailSpacing,
  color,
}: NavBarIndicatorProps) {
  const { firstTrailStyle, secondTrailStyle } = useIndicatorDragAnimation({
    positionX,
    positionY,
    indicatorScale,
    isDragging,
    trailMix,
    indicatorSize,
    firstTrailSpacing,
    secondTrailSpacing,
  });
  const indicatorStyle = useAnimatedStyle(() => ({
    opacity: tabCentersReady ? 1 : 0,
    left: positionX.get() - (indicatorSize * indicatorScale.get()) / 2,
    top: positionY.get() - (indicatorSize * indicatorScale.get()) / 2,
    width: indicatorSize * indicatorScale.get(),
    height: indicatorSize * indicatorScale.get(),
    borderRadius: (indicatorSize * indicatorScale.get()) / 2,
  }));
  const baseIndicatorStyle = {
    position: 'absolute' as const,
    left: 0,
    top: 0,
    width: indicatorSize,
    height: indicatorSize,
    borderRadius: indicatorSize / 2,
    backgroundColor: color,
    zIndex: 1,
  };

  return (
    <>
      <Animated.View
        pointerEvents="none"
        style={[baseIndicatorStyle, secondTrailStyle]}
      />
      <Animated.View
        pointerEvents="none"
        style={[baseIndicatorStyle, firstTrailStyle]}
      />
      <Animated.View
        pointerEvents="none"
        style={[baseIndicatorStyle, indicatorStyle]}
      />
    </>
  );
}
