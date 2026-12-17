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
import type { FilterDropdownConstants } from '../types/filterDropdown.types';
import * as defaultConstants from '../constants/filterDropdown.constants';

export default function useFilterDropdownMotion(
  visible: boolean,
  triggerBounds: FilterDropdownTriggerBounds | null,
  viewport: FilterDropdownViewportBounds | null,
  onClose: () => void,
  constants: FilterDropdownConstants = defaultConstants,
) {
  const reducedMotion = useReducedMotion();
  const [isMounted, setIsMounted] = useState(visible);
  const backdropProgress = useSharedValue(0);
  const sheetProgress = useSharedValue(0);
  const dragOffset = useSharedValue(0);
  const sheetHeight = useSharedValue(0);
  const isClosing = useSharedValue(false);
  const {
    backdropAnimatedStyle,
    sheetAnimatedProps,
    sheetAnimatedStyle,
  } =
    useFilterDropdownAnimatedStyles(
      triggerBounds,
      viewport,
      backdropProgress,
      sheetProgress,
      dragOffset,
      isClosing,
    );
  const previousVisible = useRef(false);
  const mounted = useRef(false);
  const opening = useRef(false);
  const closing = useRef(false);
  const closeSequence = useRef(0);
  const finishedAnimations = useRef(0);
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
    setIsMounted(false);
    onCloseRef.current();
  }, []);

  const animateClose = useCallback((requestedDuration = constants.MOTION_DURATION_MS) => {
    console.log('TEMP animateClose', mounted.current, closing.current); // TEMP
    if (!mounted.current || closing.current) return;

    opening.current = false;
    closing.current = true;
    isClosing.set(true);
    cancelAnimation(dragOffset);
    cancelAnimation(backdropProgress);
    cancelAnimation(sheetProgress);
    finishedAnimations.current = 0;
    const sequence = ++closeSequence.current;
    const duration = reducedMotion ? 0 : requestedDuration;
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
    isClosing,
    reducedMotion,
    sheetHeight,
    sheetProgress,
    constants,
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
    setIsMounted(true);
    isClosing.set(false);
    cancelAnimation(backdropProgress);
    cancelAnimation(sheetProgress);
    cancelAnimation(dragOffset);
    backdropProgress.set(0);
    sheetProgress.set(0);
    dragOffset.set(0);
  }, [
    backdropProgress,
    dragOffset,
    isClosing,
    sheetProgress,
    triggerBounds,
    visible,
  ]);

  useEffect(() => {
    if (visible || closing.current || !mounted.current) return;
    mounted.current = false;
    previousVisible.current = false;
    opening.current = false;
    closeSequence.current += 1;
    setIsMounted(false);
  }, [visible]);

  useEffect(() => {
    if (!visible || !mounted.current || !opening.current || !viewport) return;
    opening.current = false;
    const duration = reducedMotion ? 0 : constants.MOTION_DURATION_MS;
    backdropProgress.set(
      withTiming(1, {
        duration: reducedMotion ? 0 : constants.BACKDROP_OPEN_DURATION_MS,
        easing: Easing.out(Easing.exp),
      }),
    );
    sheetProgress.set(
      withTiming(1, {
        duration,
        easing: Easing.out(Easing.cubic),
      }),
    );
  }, [backdropProgress, constants, reducedMotion, sheetProgress, viewport, visible]);

  const closeFromGesture = useCallback(
    (duration: number) => animateClose(duration),
    [animateClose],
  );
  const drag = useFilterDropdownDrag(
    dragOffset,
    sheetHeight,
    closeFromGesture,
    reducedMotion,
    constants,
  );
  const setSheetHeight = useCallback(
    (height: number) => sheetHeight.set(height),
    [sheetHeight],
  );
  const requestClose = useCallback(
    () => animateClose(),
    [animateClose],
  );

  return {
    isMounted: visible || isMounted,
    requestClose,
    ...drag,
    setSheetHeight,
    backdropAnimatedStyle,
    sheetAnimatedProps,
    sheetAnimatedStyle,
  };
}
