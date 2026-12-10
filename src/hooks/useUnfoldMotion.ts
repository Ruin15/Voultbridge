import { useCallback, useRef, useState } from 'react';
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
  const [isSnapping, setIsSnapping] = useState(false);
  const isOpenRef = useRef(false);
  const progress = useSharedValue(0);
  const snapping = useSharedValue(false);
  const reducedMotion = useReducedMotion();

  const handleUnmount = useCallback(() => {
    setIsMounted(false);
  }, []);

  const beginSnap = useCallback(
    function beginSnap() {
      'worklet';
      snapping.set(true);
      scheduleOnRN(setIsSnapping, true);
    },
    [snapping],
  );

  const finishSnap = useCallback(
    function finishSnap(finished?: boolean) {
      'worklet';
      if (!finished) return;
      snapping.set(false);
      scheduleOnRN(setIsSnapping, false);
    },
    [snapping],
  );

  const open = useCallback(() => {
    if (isOpenRef.current) return;
    isOpenRef.current = true;
    setIsMounted(true);
    setIsOpen(true);
    setIsSnapping(true);
    snapping.set(true);
    progress.set(
      reducedMotion
        ? withTiming(1, { duration: REDUCED_MOTION_DURATION_MS }, finishSnap)
        : withSpring(1, OPEN_SPRING, finishSnap),
    );
  }, [finishSnap, progress, reducedMotion, snapping]);

  const close = useCallback((durationMs?: number) => {
    isOpenRef.current = false;
    setIsOpen(false);
    setIsSnapping(true);
    snapping.set(true);
    progress.set(
      withTiming(
        0,
        {
          duration: reducedMotion
            ? REDUCED_MOTION_DURATION_MS
            : durationMs ?? OPEN_DURATION_MS * CLOSE_DURATION_RATIO,
        },
        (finished) => {
          'worklet';
          if (!finished) return;
          scheduleOnRN(handleUnmount);
          finishSnap(finished);
        },
      ),
    );
  }, [finishSnap, handleUnmount, progress, reducedMotion, snapping]);

  const setExpanded = useCallback(
    (expanded: boolean, durationMs?: number) => {
      if (expanded === isOpen) return;
      if (expanded) open();
      else close(durationMs);
    },
    [close, isOpen, open],
  );

  return {
    isOpen,
    isMounted,
    isSnapping,
    progress,
    snapping,
    beginSnap,
    open,
    close,
    finishSnap,
    setExpanded,
  };
}
