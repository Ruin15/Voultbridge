import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';
import {
  OPACITY_START,
  SCALE_END,
  SCALE_START,
} from '../../constants/myLocationBtn.constants';

type LocationPulseProps = {
  size: number;
  color: string;
  progress: SharedValue<number>;
  reducedMotion: boolean;
};

export default function LocationPulse({
  size,
  color,
  progress,
  reducedMotion,
}: LocationPulseProps) {
  const pulseStyle = useAnimatedStyle(
    () => {
      const current = progress.get();
      return {
        opacity: reducedMotion
          ? OPACITY_START
          : interpolate(
              current,
              [0, 1],
              [OPACITY_START, 0],
              Extrapolation.CLAMP,
            ),
        transform: [
          {
            scale: reducedMotion
              ? SCALE_END
              : interpolate(
                  current,
                  [0, 1],
                  [SCALE_START, SCALE_END],
                  Extrapolation.CLAMP,
                ),
          },
        ],
      };
    },
    [progress, reducedMotion],
  );

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        pulseStyle,
      ]}
    />
  );
}
