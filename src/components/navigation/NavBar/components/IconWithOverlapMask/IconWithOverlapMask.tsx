import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { getMaskGeometry } from '../../helpers/navBarMath';
import { NAV_BAR_COLORS, NAV_BAR_STROKE_WIDTHS } from '../../constants/navBar.constants';
import type { TabCenter } from '../../types/navBar.types';
import IconImage from '../IconImage';
import type { DerivedValue, SharedValue } from 'react-native-reanimated';
import type { NavigationTab } from '../../../navigationTabs';

type IconWithOverlapMaskProps = {
  Icon: NavigationTab['Icon'];
  size: number;
  color: string;
  center?: TabCenter;
  indicatorSize: number;
  indicatorX: SharedValue<number>;
  indicatorY: SharedValue<number>;
  indicatorScale: SharedValue<number>;
  tabScale: DerivedValue<number>;
  containerSize?: number;
  fixedDiameter?: number;
  strokeWidth?: number;
  forceWhite?: SharedValue<number>;
}

export default function IconWithOverlapMask({
  Icon,
  size,
  color,
  center,
  indicatorSize,
  indicatorX,
  indicatorY,
  indicatorScale,
  tabScale,
  containerSize = indicatorSize,
  fixedDiameter,
  strokeWidth = NAV_BAR_STROKE_WIDTHS.default,
  forceWhite,
}: IconWithOverlapMaskProps) {
  const maskStyle = useAnimatedStyle(() => {
    if (!center) return { opacity: 0 };

    const s = tabScale.get();
    const half = containerSize / 2;
    const diameter = fixedDiameter ?? indicatorSize * indicatorScale.get();
    const geometry = getMaskGeometry(
      half,
      indicatorX.get(),
      indicatorY.get(),
      center.x,
      center.y,
      diameter,
      s,
    );

    return {
      opacity: 1,
      left: geometry.left,
      top: geometry.top,
      width: geometry.diameter,
      height: geometry.diameter,
      borderRadius: geometry.diameter / 2,
    };
  });

  const iconPositionStyle = useAnimatedStyle(() => {
    if (!center) return { left: 0, top: 0 };

    const s = tabScale.get();
    const half = containerSize / 2;
    const diameter = fixedDiameter ?? indicatorSize * indicatorScale.get();
    const geometry = getMaskGeometry(
      half,
      indicatorX.get(),
      indicatorY.get(),
      center.x,
      center.y,
      diameter,
      s,
    );

    return {
      left: -geometry.left,
      top: -geometry.top,
    };
  });

  const forceWhiteStyle = useAnimatedStyle(() => ({
    opacity: forceWhite?.get() ?? 0,
  }));

  return (
    <View
      style={{
        width: containerSize,
        height: containerSize,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <IconImage Icon={Icon} size={size} color={color} strokeWidth={strokeWidth} />
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            overflow: 'hidden',
            zIndex: 1,
          },
          maskStyle,
        ]}
      >
        <Animated.View
          style={[
            {
              position: 'absolute',
              width: containerSize,
              height: containerSize,
              alignItems: 'center',
              justifyContent: 'center',
            },
            iconPositionStyle,
          ]}
        >
          <IconImage Icon={Icon} size={size} color={NAV_BAR_COLORS.white} strokeWidth={strokeWidth} />
        </Animated.View>
      </Animated.View>
      {forceWhite && (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 2,
            },
            forceWhiteStyle,
          ]}
        >
          <IconImage Icon={Icon} size={size} color={NAV_BAR_COLORS.white} strokeWidth={strokeWidth} />
        </Animated.View>
      )}
    </View>
  );
}
