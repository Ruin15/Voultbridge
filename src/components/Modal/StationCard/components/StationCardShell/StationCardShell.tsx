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
  cardWidth: number;
  layout: StationCardLayout;
  cardStyle: StyleProp<ViewStyle>;
  animatedStyle: AnimatedStyle<ViewStyle>;
  interactive: boolean;
  onLayoutHeight: (height: number) => void;
  children: ReactNode;
};

export default function StationCardShell({
  unit,
  cardWidth,
  layout,
  cardStyle,
  animatedStyle,
  interactive,
  onLayoutHeight,
  children,
}: StationCardShellProps) {
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: layout.bottomOffset,
        alignItems: 'center',
        // borderWidth: 2,
        // borderColor: 'rgba(255,0,0,0.5)',
      }}
    >
      <Animated.View
        pointerEvents={interactive ? 'auto' : 'none'}
        onLayout={(event) => onLayoutHeight(event.nativeEvent.layout.height)}
        style={[
          {
            width: cardWidth,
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
