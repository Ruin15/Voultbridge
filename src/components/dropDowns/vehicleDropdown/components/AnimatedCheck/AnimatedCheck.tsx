import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Check } from 'lucide-react-native';
import {
  CHECK_DURATION_MS,
  REDUCED_MOTION_DURATION_MS,
  VEHICLE_MENU_COLORS,
} from '../../constants/vehicleMenu.constants';

type AnimatedCheckProps = {
  size: number;
  animate: boolean;
  onFinish?: () => void;
};

export default function AnimatedCheck({
  size,
  animate,
  onFinish,
}: AnimatedCheckProps) {
  const reducedMotion = useReducedMotion();
  const width = useSharedValue(animate ? 0 : size);
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    width: width.get(),
    height: size,
    overflow: 'hidden',
    transform: [{ scale: scale.get() }],
  }));

  useEffect(() => {
    if (!animate) {
      width.set(size);
      scale.set(1);
      return;
    }

    width.set(
      withTiming(
        size,
        {
          duration: reducedMotion
            ? REDUCED_MOTION_DURATION_MS
            : CHECK_DURATION_MS,
        },
        (finished) => {
          if (finished && onFinish) {
            scheduleOnRN(onFinish);
          }
        }
      )
    );

    if (!reducedMotion) {
      scale.set(
        withSequence(
          withTiming(1.08, { duration: CHECK_DURATION_MS * 0.7 }),
          withTiming(1, { duration: CHECK_DURATION_MS * 0.3 })
        )
      );
    }
  }, [animate, onFinish, reducedMotion, scale, size, width]);

  return (
    <Animated.View style={animatedStyle}>
      <View
        style={{
          position: 'absolute',
          left: 0,
          width: size,
          height: size,
        }}
      >
        <Check
          size={size}
          color={VEHICLE_MENU_COLORS.brandDark}
          strokeWidth={1.8}
        />
      </View>
    </Animated.View>
  );
}
