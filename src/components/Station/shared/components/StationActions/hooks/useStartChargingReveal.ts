import { useEffect } from 'react';
import {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  STATION_ACTION_DIRECTIONS_SELECTED_FLEX,
  STATION_ACTION_REVEAL_DURATION_MS,
} from '../../../constants/stationVariant.constants';

export default function useStartChargingReveal(
  selected: boolean,
  animated: boolean,
  gap: number,
) {
  const progress = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    const target = selected ? 1 : 0;
    progress.set(
      animated
        ? withTiming(target, {
            duration: STATION_ACTION_REVEAL_DURATION_MS,
            easing: Easing.linear,
          })
        : target,
    );
  }, [animated, progress, selected]);

  const startStyle = useAnimatedStyle(() => {
    'worklet';
    return { flexGrow: progress.get(), opacity: progress.get() };
  }, []);

  const directionsStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      flexGrow:
        1 - progress.get() * (1 - STATION_ACTION_DIRECTIONS_SELECTED_FLEX),
      marginLeft: progress.get() * gap,
    };
  }, [gap]);

  return { startStyle, directionsStyle };
}