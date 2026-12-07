import { useCallback, useState } from 'react';
import {
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
  type WithSpringConfig,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

const OPEN_SPRING: WithSpringConfig = {
  damping: 18,
  stiffness: 160,
  mass: 1,
};
const OPEN_DURATION_MS = 420;
const CLOSE_DURATION_RATIO = 0.6;
const REDUCED_MOTION_DURATION_MS = 120;

export default function useUnfoldMotion() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const progress = useSharedValue(0);
  const reducedMotion = useReducedMotion();

  const handleUnmount = useCallback(() => {
    setIsMounted(false);
  }, []);

  const open = useCallback(() => {
    setIsMounted(true);
    setIsOpen(true);
    progress.set(
      reducedMotion
        ? withTiming(1, { duration: REDUCED_MOTION_DURATION_MS })
        : withSpring(1, OPEN_SPRING),
    );
  }, [progress, reducedMotion]);

  const close = useCallback((durationMs?: number) => {
    setIsOpen(false);
    progress.set(
      withTiming(
        0,
        {
          duration: reducedMotion
            ? REDUCED_MOTION_DURATION_MS
            : durationMs ?? OPEN_DURATION_MS * CLOSE_DURATION_RATIO,
        },
        (finished) => {
          if (finished) scheduleOnRN(handleUnmount);
        },
      ),
    );
  }, [handleUnmount, progress, reducedMotion]);

  const setExpanded = useCallback(
    (expanded: boolean, durationMs?: number) => {
      if (expanded === isOpen) return;
      if (expanded) open();
      else close(durationMs);
    },
    [close, isOpen, open],
  );

  return { isOpen, isMounted, progress, open, close, setExpanded };
}
