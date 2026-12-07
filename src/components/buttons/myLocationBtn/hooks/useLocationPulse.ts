import { useEffect } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import {
  cancelAnimation,
  Easing,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useIsFocused } from 'expo-router';
import {
  PULSE_DURATION,
  PULSE_REST,
  SCALE_END,
  SCALE_START,
} from '../constants/myLocationBtn.constants';

export default function useLocationPulse() {
  const progress = useSharedValue(0);
  const isFocused = useIsFocused();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    let appState = AppState.currentState;
    const stop = () => {
      cancelAnimation(progress);
      progress.set(0);
    };
    const start = () => {
      if (!isFocused || appState !== 'active' || reducedMotion) {
        stop();
        return;
      }
      progress.set(0);
      progress.set(
        withRepeat(
          withSequence(
            withTiming(1, {
              duration: PULSE_DURATION,
              easing: Easing.out(Easing.cubic),
            }),
            withDelay(
              PULSE_REST,
              withTiming(0, { duration: 0 }),
            ),
          ),
          -1,
          false,
        ),
      );
    };
    const handleAppState = (nextState: AppStateStatus) => {
      appState = nextState;
      if (nextState === 'active') start();
      else stop();
    };

    const subscription = AppState.addEventListener('change', handleAppState);
    start();
    return () => {
      subscription.remove();
      stop();
    };
  }, [isFocused, progress, reducedMotion]);

  return { progress, reducedMotion };
}
