import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

const OPEN_DURATION_MS = 420;
const CLOSE_DURATION_MS = 252;
const REDUCED_MOTION_DURATION_MS = 120;
const START_TRANSLATE_Y_RATIO = 1.15;

export default function useCardSlideMotion(onClosed: () => void) {
  const [isOpen, setIsOpen] = useState(false);
  const progress = useSharedValue(0);
  const cardHeight = useSharedValue(0);
  const reducedMotion = useReducedMotion();
  const onClosedRef = useRef(onClosed);
  const mountedRef = useRef(true);
  const openingStartedRef = useRef(false);

  useEffect(() => {
    onClosedRef.current = onClosed;
  }, [onClosed]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const open = useCallback(() => {
    if (!mountedRef.current || openingStartedRef.current) return;
    openingStartedRef.current = true;
    progress.set(
      withTiming(
        1,
        {
          duration: reducedMotion
            ? REDUCED_MOTION_DURATION_MS
            : OPEN_DURATION_MS,
          easing: Easing.out(Easing.cubic),
        },
        (finished) => {
          if (finished) scheduleOnRN(setIsOpen, true);
        },
      ),
    );
  }, [progress, reducedMotion]);

  const close = useCallback(() => {
    if (!mountedRef.current) return;
    setIsOpen(false);
    progress.set(
      withTiming(
        0,
        {
          duration: reducedMotion
            ? REDUCED_MOTION_DURATION_MS
            : CLOSE_DURATION_MS,
          easing: Easing.out(Easing.cubic),
        },
        (finished) => {
          if (finished && mountedRef.current) {
            scheduleOnRN(onClosedRef.current);
          }
        },
      ),
    );
  }, [progress, reducedMotion]);

  useEffect(() => {
    open();
  }, [open]);

  const animatedStyle = useAnimatedStyle(
    () => ({
      transform: [
        {
          translateY:
            cardHeight.get() *
            START_TRANSLATE_Y_RATIO *
            (1 - progress.get()),
        },
      ],
      opacity: progress.get(),
    }),
    [cardHeight, progress],
  );

  const setCardHeight = useCallback(
    (nextHeight: number) => cardHeight.set(nextHeight),
    [cardHeight],
  );

  return { isOpen, progress, animatedStyle, close, setCardHeight };
}
