import type { ReactNode } from 'react';
import Animated, { useAnimatedStyle, useDerivedValue } from 'react-native-reanimated';
import type { DerivedValue, SharedValue } from 'react-native-reanimated';
import { getGrowProgress } from '../../helpers/navBarMath';
import { GROW_MAX, GROW_RANGE_FACTOR } from '../../constants/navBar.constants';
import type { TabCenter } from '../../types/navBar.types';

type GrowTabProps = {
  center?: TabCenter;
  indicatorSize: number;
  indicatorX: SharedValue<number>;
  growMix: SharedValue<number>;
  gap: number;
  children: (tabScale: DerivedValue<number>) => ReactNode;
}

export default function GrowTab({
  center,
  indicatorSize,
  indicatorX,
  growMix,
  gap,
  children,
}: GrowTabProps) {
  const growRange = indicatorSize * GROW_RANGE_FACTOR;
  const tabScale = useDerivedValue(() => {
    if (!center) return 1;

    const progress = getGrowProgress(indicatorX.get(), center.x, growRange);
    return 1 + (GROW_MAX - 1) * progress * growMix.get();
  });
  const growStyle = useAnimatedStyle(() => ({
    transform: [{ scale: tabScale.get() }],
  }));

  return (
    <Animated.View
      style={[
        {
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap,
          transformOrigin: ['50%', indicatorSize / 2, 0],
        },
        growStyle,
      ]}
    >
      {children(tabScale)}
    </Animated.View>
  );
}
