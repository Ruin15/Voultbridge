import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import type { DerivedValue, SharedValue } from 'react-native-reanimated';
import type { NavigationTab, NavigationTabLabel } from '../../../navigationTabs';
import { NAV_BAR_COLORS, NAV_BAR_STROKE_WIDTHS } from '../../constants/navBar.constants';
import type { TabCenter } from '../../types/navBar.types';
import GrowLabel from '../GrowLabel';
import IconWithOverlapMask from '../IconWithOverlapMask';

type ScanTabProps = {
  Icon: NavigationTab['Icon'];
  label: NavigationTabLabel;
  size: number;
  color: string;
  center?: TabCenter;
  indicatorSize: number;
  indicatorX: SharedValue<number>;
  indicatorY: SharedValue<number>;
  indicatorScale: SharedValue<number>;
  scanTabScale: DerivedValue<number>;
  scanButtonSize: number;
  scanContactProgress: SharedValue<number>;
  scanPressedMix: SharedValue<number>;
  growMix: SharedValue<number>;
  growMax: number;
  labelGrowRange: number;
  labelFontSize: number;
  labelLetterSpacing: number;
  isActive: boolean;
}

const AnimatedLinearGradient = Animated.createAnimatedComponent(View);

export default function ScanTab({
  Icon,
  label,
  size,
  color,
  center,
  indicatorSize,
  indicatorX,
  indicatorY,
  indicatorScale,
  scanTabScale,
  scanButtonSize,
  scanContactProgress,
  scanPressedMix,
  growMix,
  growMax,
  labelGrowRange,
  labelFontSize,
  labelLetterSpacing,
  isActive,
}: ScanTabProps) {
  const scanContactFillStyle = useAnimatedStyle(() => {
    const diameter = scanButtonSize * scanContactProgress.get();

    return {
      left: (scanButtonSize - diameter) / 2,
      top: (scanButtonSize - diameter) / 2,
      width: diameter,
      height: diameter,
      borderRadius: diameter / 2,
      opacity: scanContactProgress.get(),
    };
  });

  return (
    <>
      <View
        style={{
          width: scanButtonSize,
          height: scanButtonSize,
          borderRadius: scanButtonSize / 2,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: 'rgba(0,127,218,0.12)',
          // overflow: 'hidden',
        }}
      >
        <AnimatedLinearGradient
          style={{
            ...StyleSheet.absoluteFill,
            borderRadius: scanButtonSize / 2,
            backgroundImage: 'linear-gradient(to bottom,  rgba(0, 127, 218, 0.73) 100%, rgba(0,127,218,0.12) 35.5%)',
          }}
        />
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              backgroundColor: NAV_BAR_COLORS.indicator,
            },
            scanContactFillStyle,
          ]}
        />
        <IconWithOverlapMask
          Icon={Icon}
          size={size}
          color={color}
          center={center}
          indicatorSize={indicatorSize}
          indicatorX={indicatorX}
          indicatorY={indicatorY}
          indicatorScale={indicatorScale}
          tabScale={scanTabScale}
          containerSize={scanButtonSize}
          fixedDiameter={indicatorSize}
          strokeWidth={NAV_BAR_STROKE_WIDTHS.scan}
          forceWhite={scanPressedMix}
        />
      </View>
      <GrowLabel
        label={label}
        center={center}
        indicatorX={indicatorX}
        growMix={growMix}
        growMax={growMax}
        range={labelGrowRange}
        fontSize={labelFontSize}
        letterSpacing={labelLetterSpacing}
        isActive={isActive}
      />
    </>
  );
}
