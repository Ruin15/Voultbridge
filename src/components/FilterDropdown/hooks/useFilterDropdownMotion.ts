import { useCallback, useEffect, useRef, useState } from 'react';
import {
  cancelAnimation,
  Easing,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import useFilterDropdownAnimatedStyles from './useFilterDropdownAnimatedStyles';
import type {
  FilterDropdownTriggerBounds,
  FilterDropdownViewportBounds,
} from '../types/filterDropdown.types';

const MOTION_DURATION_MS = 360;
const BACKDROP_OPEN_DURATION_MS = 300;

export default function useFilterDropdownMotion(
  visible: boolean,
  triggerBounds: FilterDropdownTriggerBounds | null,
  viewport: FilterDropdownViewportBounds | null,
  onClose: () => void,
) {
  const reducedMotion = useReducedMotion();
  const [isClosing, setIsClosing] = useState(false);
  const backdropProgress = useSharedValue(0);
  const sheetProgress = useSharedValue(0);
  const { backdropAnimatedStyle, sheetAnimatedStyle } =
    useFilterDropdownAnimatedStyles(
      triggerBounds,
      viewport,
      backdropProgress,
      sheetProgress,
    );
  const previousVisible = useRef(false);
  const mounted = useRef(false);
  const opening = useRef(false);
  const closing = useRef(false);
  const closeSequence = useRef(0);
  const finishedAnimations = useRef(0);
  const notifyOnClose = useRef(false);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const finishClose = useCallback((sequence: number) => {
    if (sequence !== closeSequence.current || !closing.current) return;
    finishedAnimations.current += 1;
    if (finishedAnimations.current < 2) return;

    closing.current = false;
    mounted.current = false;
    previousVisible.current = false;
    setIsClosing(false);
    if (notifyOnClose.current) onCloseRef.current();
  }, []);

  const animateClose = useCallback((notifyParent: boolean) => {
    if (!mounted.current || closing.current) {
      if (!notifyParent) notifyOnClose.current = false;
      return;
    }

    opening.current = false;
    closing.current = true;
    notifyOnClose.current = notifyParent;
    finishedAnimations.current = 0;
    setIsClosing(true);
    const sequence = ++closeSequence.current;
    const duration = reducedMotion ? 0 : MOTION_DURATION_MS;
    const onAnimationFinish = (finished?: boolean) => {
      'worklet';
      if (finished) scheduleOnRN(finishClose, sequence);
    };

    backdropProgress.set(
      withTiming(0, {
        duration,
        easing: Easing.in(Easing.cubic),
      }, onAnimationFinish),
    );
    sheetProgress.set(
      withTiming(0, {
        duration,
        easing: Easing.in(Easing.cubic),
      }, onAnimationFinish),
    );
  }, [backdropProgress, finishClose, reducedMotion, sheetProgress]);

  useEffect(() => {
    if (!visible || previousVisible.current) return;
    if (!triggerBounds) {
      throw new Error('FilterDropdown requires measured trigger bounds when opening.');
    }

    previousVisible.current = true;
    closeSequence.current += 1;
    closing.current = false;
    opening.current = true;
    mounted.current = true;
    notifyOnClose.current = false;
    cancelAnimation(backdropProgress);
    cancelAnimation(sheetProgress);
    backdropProgress.set(0);
    sheetProgress.set(0);
  }, [backdropProgress, sheetProgress, triggerBounds, visible]);

  useEffect(() => {
    if (!visible || !mounted.current || !opening.current || !viewport) return;
    opening.current = false;
    const duration = reducedMotion ? 0 : MOTION_DURATION_MS;
    backdropProgress.set(
      withTiming(1, {
        duration: reducedMotion ? 0 : BACKDROP_OPEN_DURATION_MS,
        easing: Easing.out(Easing.exp),
      }),
    );
    sheetProgress.set(
      withTiming(1, {
        duration,
        easing: Easing.out(Easing.cubic),
      }),
    );
  }, [backdropProgress, reducedMotion, sheetProgress, viewport, visible]);

  return {
    isMounted: visible || isClosing,
    isClosing,
    requestClose: () => animateClose(true),
    backdropAnimatedStyle,
    sheetAnimatedStyle,
  };
}
