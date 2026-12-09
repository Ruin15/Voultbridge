import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { CARD_DRAG_START_TRANSLATE_Y_RATIO } from '../constants/stationCard.constants';

const OPEN_DURATION_MS = 420;
const CLOSE_DURATION_MS = 252;
const REDUCED_MOTION_DURATION_MS = 120;

export default function useCardSlideMotion(
  onClosed: () => void,
  animateEntrance = true,
) {
  const [isOpen, setIsOpen] = useState(!animateEntrance);
  const progress = useSharedValue(animateEntrance ? 0 : 1);
  const cardHeight = useSharedValue(0);
  const mounted = useSharedValue(true);
  const reducedMotion = useReducedMotion();
  const onClosedRef = useRef(onClosed);
  const openingStartedRef = useRef(!animateEntrance);

  useEffect(() => {
    onClosedRef.current = onClosed;
  }, [onClosed]);

  useEffect(() => {
    mounted.set(true);
    return () => {
      mounted.set(false);
    };
  }, [mounted]);

  const notifyClosed = useCallback(() => {
    if (mounted.get()) onClosedRef.current();
  }, [mounted]);

  const onOpenAnimationFinished = useCallback(
    function onOpenAnimationFinished(finished?: boolean) {
      'worklet';
      if (finished) scheduleOnRN(setIsOpen, true);
    },
    [],
  );

  const onCloseAnimationFinished = useCallback(
    function onCloseAnimationFinished(finished?: boolean) {
      'worklet';
      if (finished && mounted.get()) scheduleOnRN(notifyClosed);
    },
    [mounted, notifyClosed],
  );

  const open = useCallback(() => {
    if (!mounted.get() || openingStartedRef.current) return;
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
        onOpenAnimationFinished,
      ),
    );
  }, [mounted, onOpenAnimationFinished, progress, reducedMotion]);

  const close = useCallback(() => {
    if (!mounted.get()) return;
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
        onCloseAnimationFinished,
      ),
    );
  }, [mounted, onCloseAnimationFinished, progress, reducedMotion]);

  useEffect(() => {
    if (animateEntrance) open();
  }, [animateEntrance, open]);

  const animatedStyle = useAnimatedStyle(
    () => {
      'worklet';
      return {
        transform: [
          {
            translateY:
              cardHeight.get() *
              CARD_DRAG_START_TRANSLATE_Y_RATIO *
              (1 - progress.get()),
          },
        ],
        opacity: progress.get(),
      };
    },
    [cardHeight, progress],
  );

  const setCardHeight = useCallback(
    (nextHeight: number) => cardHeight.set(nextHeight),
    [cardHeight],
  );

  return {
    isOpen,
    progress,
    cardHeight,
    animatedStyle,
    close,
    setCardHeight,
  };
}
