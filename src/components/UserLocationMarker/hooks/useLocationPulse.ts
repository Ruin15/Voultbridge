import { useEffect, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useIsFocused } from 'expo-router';
import {
  PULSE_ACTIVE_FRAMES,
  PULSE_DURATION,
  PULSE_REST,
  PULSE_TICK_MS,
} from '../constants/userLocationMarker.constants';

const PULSE_PERIOD = PULSE_DURATION + PULSE_REST;

export default function useLocationPulse() {
  const [frame, setFrame] = useState(PULSE_ACTIVE_FRAMES);
  const isFocused = useIsFocused();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    let appState = AppState.currentState;
    let timer: ReturnType<typeof setInterval> | null = null;

    const stop = () => {
      if (timer) clearInterval(timer);
      timer = null;
      setFrame(PULSE_ACTIVE_FRAMES);
    };
    const start = () => {
      stop();
      if (!isFocused || appState !== 'active' || reducedMotion) return;
      const startedAt = Date.now();
      timer = setInterval(() => {
        const elapsed = (Date.now() - startedAt) % PULSE_PERIOD;
        setFrame(
          elapsed < PULSE_DURATION
            ? Math.floor((elapsed / PULSE_DURATION) * PULSE_ACTIVE_FRAMES)
            : PULSE_ACTIVE_FRAMES,
        );
      }, PULSE_TICK_MS);
    };
    const handleAppState = (next: AppStateStatus) => {
      appState = next;
      if (next === 'active') start();
      else stop();
    };

    const subscription = AppState.addEventListener('change', handleAppState);
    start();
    return () => {
      subscription.remove();
      stop();
    };
  }, [isFocused, reducedMotion]);

  return { frame };
}