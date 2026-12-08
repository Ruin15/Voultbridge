import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import type { AnimatedStyle } from 'react-native-reanimated';

type StationCardLayout = {
  bottomOffset: number;
  maxCardHeight: number;
  minCardHeight: number;
  verticalPadding: number;
  contentGap: number;
};

type StationCardShellProps = {
  unit: (value: number) => number;
  layout: StationCardLayout;
  cardStyle: StyleProp<ViewStyle>;
  animatedStyle: AnimatedStyle<ViewStyle>;
  onLayoutHeight: (height: number) => void;
  children: ReactNode;
};

export default function StationCardShell({
  unit,
  layout,
  cardStyle,
  animatedStyle,
  onLayoutHeight,
  children,
}: StationCardShellProps) {
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: unit(12),
        right: unit(12),
        bottom: layout.bottomOffset,
        alignItems: 'center',
      }}
    >
      <Animated.View
        onLayout={(event) => onLayoutHeight(event.nativeEvent.layout.height)}
        style={[
          {
            width: '100%',
            maxWidth: unit(377),
            minHeight: layout.minCardHeight,
            maxHeight: layout.maxCardHeight,
            paddingHorizontal: unit(12),
            paddingVertical: layout.verticalPadding,
            borderWidth: 1,
            borderColor: 'rgba(50,58,63,0.08)',
            backgroundColor: '#ffffff',
            gap: layout.contentGap,
          },
          cardStyle,
          animatedStyle,
        ]}
      >
        {children}
      </Animated.View>
    </View>
  );
}
