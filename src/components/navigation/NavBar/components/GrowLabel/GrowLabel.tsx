import { FONT_CLASSES } from '@/constants/fonts';
import { useFontsContext } from '@/context/FontsContext';
import { Text } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import type { NavigationTabLabel } from '../../../navigationTabs';
import { getGrowProgress } from '../../helpers/navBarMath';
import { NAV_BAR_COLORS } from '../../constants/navBar.constants';
import type { TabCenter } from '../../types/navBar.types';

type GrowLabelProps = {
  label: NavigationTabLabel;
  center?: TabCenter;
  indicatorX: SharedValue<number>;
  growMix: SharedValue<number>;
  growMax: number;
  range: number;
  fontSize: number;
  letterSpacing: number;
  isActive: boolean;
}

export default function GrowLabel({
  label,
  center,
  indicatorX,
  growMix,
  growMax,
  range,
  fontSize,
  letterSpacing,
  isActive,
}: GrowLabelProps) {
  const { fontsLoaded } = useFontsContext();
  const scale = useDerivedValue(() => {
    if (!center) return 1;

    const progress = getGrowProgress(indicatorX.get(), center.x, range);
    return 1 + (growMax - 1) * progress * growMix.get();
  });
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  return (
    <Animated.View
      style={[
        {
          alignSelf: 'center',
          transformOrigin: ['50%', '50%', 0],
        },
        animatedStyle,
      ]}
    >
      <Text
        numberOfLines={1}
        style={{
          fontSize,
          letterSpacing,
          color: isActive ? NAV_BAR_COLORS.icon : NAV_BAR_COLORS.muted,
        }}
        className={`text-center uppercase leading-[10px] ${
          fontsLoaded ? FONT_CLASSES.primaryDisplay : ''
        }`}
      >
        {label}
      </Text>
    </Animated.View>
  );
}
