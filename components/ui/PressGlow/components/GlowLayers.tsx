import { View } from 'react-native';
import Animated, { type useAnimatedStyle } from 'react-native-reanimated';
import { GLOW_LAYERS } from '../constants/pressGlow.constants';

type GlowLayersProps = {
  diameter: number;
  color: string;
  glowStyle: ReturnType<typeof useAnimatedStyle>;
};

export default function GlowLayers({
  diameter,
  color,
  glowStyle,
}: GlowLayersProps) {
  if (diameter === 0) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          top: 0,
          left: 0,
          width: diameter,
          height: diameter,
        },
        glowStyle,
      ]}
    >
      {GLOW_LAYERS.map(({ sizeRatio, opacity }) => {
        const size = diameter * sizeRatio;

        return (
          <View
            key={sizeRatio}
            style={{
              position: 'absolute',
              top: (diameter - size) / 2,
              left: (diameter - size) / 2,
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: color,
              opacity,
            }}
          />
        );
      })}
    </Animated.View>
  );
}
