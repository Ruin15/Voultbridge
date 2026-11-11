import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

const OPEN_DURATION_MS = 420;
const CLOSE_DURATION_MS = OPEN_DURATION_MS * 0.6;
const REDUCED_MOTION_DURATION_MS = 120;
const OPEN_ROTATE_X_DEG = 70;
const OPEN_SCALE = 0.9;
const OPEN_TRANSLATE_Y = 18;

export default function useCardUnfoldMotion(
  onClosed: () => void,
) {
  const [isOpen, setIsOpen] = useState(false);
  const progress = useSharedValue(0);
  const cardHeight = useSharedValue(0);
  const reducedMotion = useReducedMotion();
  const onClosedRef = useRef(onClosed);
  const mountedRef = useRef(true);
  const openingStartedRef = useRef(false);
  const openingActiveRef = useRef(false);

  useEffect(() => {
    onClosedRef.current = onClosed;
  }, [onClosed]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleClosed = useCallback(() => {
    if (mountedRef.current) {
      onClosedRef.current();
    }
  }, []);

  const handleOpened = useCallback(() => {
    if (mountedRef.current && openingActiveRef.current) {
      setIsOpen(true);
    }
  }, []);

  const open = useCallback(() => {
    if (!mountedRef.current || openingStartedRef.current) return;
    openingStartedRef.current = true;
    openingActiveRef.current = true;
    progress.set(
      withTiming(1, {
        duration: reducedMotion
          ? REDUCED_MOTION_DURATION_MS
          : OPEN_DURATION_MS,
        easing: Easing.out(Easing.cubic),
      }, (finished) => {
        if (finished) {
          scheduleOnRN(handleOpened);
        }
      }),
    );
  }, [handleOpened, progress, reducedMotion]);

  const close = useCallback(() => {
    if (!mountedRef.current) return;
    openingActiveRef.current = false;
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
          if (finished) {
            scheduleOnRN(handleClosed);
          }
        },
      ),
    );
  }, [handleClosed, progress, reducedMotion]);

  useEffect(() => {
    open();
  }, [open]);

  const animatedStyle = useAnimatedStyle(() => {
    const currentProgress = interpolate(
      progress.get(),
      [0, 1],
      [0, 1],
      Extrapolation.CLAMP,
    );
    const opacity = interpolate(
      currentProgress,
      [0, 0.2],
      [0, 1],
      Extrapolation.CLAMP,
    );
    const hingeOffset = cardHeight.get() / 2;
    const rotateX = reducedMotion
      ? 0
      : interpolate(
          currentProgress,
          [0, 1],
          [OPEN_ROTATE_X_DEG, 0],
          Extrapolation.CLAMP,
        );
    const scale = reducedMotion
      ? 1
      : interpolate(
          currentProgress,
          [0, 1],
          [OPEN_SCALE, 1],
          Extrapolation.CLAMP,
        );
    const translateY = reducedMotion
      ? 0
      : interpolate(
          currentProgress,
          [0, 1],
          [OPEN_TRANSLATE_Y, 0],
          Extrapolation.CLAMP,
        );

    return {
      opacity,
      transform: [
        { perspective: 1000 },
        { translateY: hingeOffset },
        { rotateX: `${rotateX}deg` },
        { translateY: -hingeOffset },
        { scale },
        { translateY },
      ],
    };
  }, [cardHeight, reducedMotion]);

  const setCardHeight = useCallback(
    (nextHeight: number) => {
      cardHeight.set(nextHeight);
    },
    [cardHeight],
  );

  return {
    isOpen,
    progress,
    animatedStyle,
    close,
    setCardHeight,
  };
}
