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
} from '../../constants/userLocationMarker.constants';
import { STATION_PIN_COLORS } from '../../../../constants/station.constants';

type LocationPulseProps = {
  size: number;
  progress: SharedValue<number>;
  reducedMotion: boolean;
};

export default function LocationPulse({
  size,
  progress,
  reducedMotion,
}: LocationPulseProps) {
  const style = useAnimatedStyle(
    () => ({
      opacity: reducedMotion
        ? OPACITY_START
        : interpolate(progress.get(), [0, 1], [OPACITY_START, 0], Extrapolation.CLAMP),
      transform: [
        {
          scale: reducedMotion
            ? SCALE_END
            : interpolate(progress.get(), [0, 1], [SCALE_START, SCALE_END], Extrapolation.CLAMP),
        },
      ],
    }),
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
          backgroundColor: STATION_PIN_COLORS.blue,
        },
        style,
      ]}
    />
  );
}
