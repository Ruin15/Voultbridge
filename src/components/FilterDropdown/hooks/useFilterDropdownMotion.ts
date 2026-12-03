import { useCallback, useEffect, useRef, useState } from 'react';
import {
  cancelAnimation,
  Easing,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import useFilterDropdownDrag from './useFilterDropdownDrag';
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
  const dragOffset = useSharedValue(0);
  const sheetHeight = useSharedValue(0);
  const { backdropAnimatedStyle, sheetAnimatedStyle } =
    useFilterDropdownAnimatedStyles(
      triggerBounds,
      viewport,
      backdropProgress,
      sheetProgress,
      dragOffset,
      sheetHeight,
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
    cancelAnimation(dragOffset);
    dragOffset.set(0);
    setIsClosing(false);
    if (notifyOnClose.current) onCloseRef.current();
  }, [dragOffset]);

  const animateClose = useCallback((notifyParent: boolean) => {
    if (!mounted.current || closing.current) {
      if (!notifyParent) notifyOnClose.current = false;
      return;
    }

    opening.current = false;
    closing.current = true;
    cancelAnimation(dragOffset);
    cancelAnimation(backdropProgress);
    cancelAnimation(sheetProgress);
    notifyOnClose.current = notifyParent;
    finishedAnimations.current = 0;
    setIsClosing(true);
    const sequence = ++closeSequence.current;
    const duration = reducedMotion ? 0 : MOTION_DURATION_MS;
    const onAnimationFinish = (finished?: boolean) => {
      'worklet';
      if (finished) scheduleOnRN(finishClose, sequence);
    };
    const closeAnimation = {
      duration,
      easing: Easing.linear,
    };
    dragOffset.set(
      withTiming(sheetHeight.get(), closeAnimation, onAnimationFinish),
    );
    backdropProgress.set(
      withTiming(0, closeAnimation, onAnimationFinish),
    );
  }, [
    backdropProgress,
    dragOffset,
    finishClose,
    reducedMotion,
    sheetHeight,
    sheetProgress,
  ]);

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
    cancelAnimation(dragOffset);
    backdropProgress.set(0);
    sheetProgress.set(0);
    dragOffset.set(0);
  }, [backdropProgress, dragOffset, sheetProgress, triggerBounds, visible]);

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

  const closeFromGesture = useCallback(
    () => animateClose(true),
    [animateClose],
  );
  const dragGesture = useFilterDropdownDrag(
    dragOffset,
    sheetHeight,
    closeFromGesture,
  );
  const setSheetHeight = useCallback(
    (height: number) => {
      if (dragOffset.get() === 0) sheetHeight.set(height);
    },
    [dragOffset, sheetHeight],
  );

  return {
    isMounted: visible || isClosing,
    isClosing,
    requestClose: () => animateClose(true),
    dragGesture,
    setSheetHeight,
    backdropAnimatedStyle,
    sheetAnimatedStyle,
  };
}
