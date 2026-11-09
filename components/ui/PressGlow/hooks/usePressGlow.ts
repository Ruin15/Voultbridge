import { useCallback, useRef, useState } from 'react';
import type {
  GestureResponderEvent,
  LayoutChangeEvent,
  PressableInstance,
} from 'react-native';
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  GLOW_DIAMETER_RATIO,
  GLOW_DEFAULT_DURATION_MS,
  GLOW_REDUCED_DURATION_MS,
} from '../constants/pressGlow.constants';
type UsePressGlowOptions = {
  glowDuration?: number;
  glowDisabled?: boolean;
  onPressIn?: (event: GestureResponderEvent) => void;
};
export function usePressGlow({
  glowDuration,
  glowDisabled = false,
  onPressIn,
}: UsePressGlowOptions) {
  const containerRef = useRef<PressableInstance | null>(null);
  const [diameter, setDiameter] = useState(0);
  const reducedMotion = useReducedMotion();
  const originX = useSharedValue(0);
  const originY = useSharedValue(0);
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width;
    setDiameter((current) =>
      current === 0 && width > 0 ? width * GLOW_DIAMETER_RATIO : current
    );
  }, []);
  const handlePressIn = useCallback(
    (event: GestureResponderEvent) => {
      onPressIn?.(event);
      if (glowDisabled) return;

      const { pageX, pageY } = event.nativeEvent;
      containerRef.current?.measure(
        (_x, _y, _width, _height, measuredPageX, measuredPageY) => {
          originX.set(pageX - measuredPageX);
          originY.set(pageY - measuredPageY);
          cancelAnimation(scale);
          cancelAnimation(opacity);

          const duration = reducedMotion
            ? GLOW_REDUCED_DURATION_MS
            : (glowDuration ?? GLOW_DEFAULT_DURATION_MS);
          scale.set(reducedMotion ? 1 : 0);
          opacity.set(1);

          if (!reducedMotion) {
            scale.set(
              withTiming(1, {
                duration,
                easing: Easing.out(Easing.cubic),
              })
            );
          }
          opacity.set(
            withTiming(0, {
              duration,
              easing: Easing.out(Easing.cubic),
            })
          );
        }
      );
    },
    [
      glowDisabled,
      glowDuration,
      onPressIn,
      opacity,
      originX,
      originY,
      reducedMotion,
      scale,
    ]
  );
  const glowStyle = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [
      { translateX: originX.get() - diameter / 2 },
      { translateY: originY.get() - diameter / 2 },
      { scale: scale.get() },
    ],
  }));

  return { containerRef, handleLayout, handlePressIn, diameter, glowStyle };
}
