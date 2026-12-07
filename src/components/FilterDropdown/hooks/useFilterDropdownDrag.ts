import { useMemo } from 'react';
import {
  useNativeGesture,
  usePanGesture,
} from 'react-native-gesture-handler';
import {
  cancelAnimation,
  Easing,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import * as defaultConstants from '../constants/filterDropdown.constants';
import { getFilterDropdownDragCloseDuration } from '../helpers/filterDropdown.helpers';
import type { FilterDropdownConstants } from '../types/filterDropdown.types';

export default function useFilterDropdownDrag(
  dragOffset: SharedValue<number>,
  sheetHeight: SharedValue<number>,
  onDismiss: (duration: number) => void,
  reducedMotion: boolean,
  constants: FilterDropdownConstants = defaultConstants,
) {
  const scrollY = useSharedValue(0);
  const draggingSheet = useSharedValue(false);
  const dragStartedOnHandle = useSharedValue(false);
  const dragStartTranslationY = useSharedValue(0);
  const scrollGesture = useNativeGesture();
  const panConfig = useMemo<Parameters<typeof usePanGesture>[0]>(
    () => ({
      activeOffsetY: constants.DRAG_ACTIVATION_DISTANCE,
      failOffsetX: [-constants.DRAG_FAIL_OFFSET_X, constants.DRAG_FAIL_OFFSET_X],
      simultaneousWith: scrollGesture,
      onBegin: (event) => {
        'worklet';
        dragStartedOnHandle.set(event.y <= constants.FILTER_DROPDOWN_HANDLE_HEIGHT);
      },
      onActivate: () => {
        'worklet';
        cancelAnimation(dragOffset);
        dragOffset.set(0);
        dragStartTranslationY.set(0);
        draggingSheet.set(
          dragStartedOnHandle.get() || scrollY.get() <= 0,
        );
      },
      onUpdate: (event) => {
        'worklet';
        if (!draggingSheet.get()) {
          if (scrollY.get() > 0) return;
          dragStartTranslationY.set(event.translationY);
          draggingSheet.set(true);
          return;
        }

        dragOffset.set(
          Math.min(
            sheetHeight.get(),
            Math.max(0, event.translationY - dragStartTranslationY.get()),
          ),
        );
      },
      onDeactivate: (event) => {
        'worklet';
        const height = sheetHeight.get();
        const dragDistance = Math.max(
          dragOffset.get(),
          Math.min(
            height,
            Math.max(0, event.translationY - dragStartTranslationY.get()),
          ),
        );
        const dismissalDistance = height * constants.DISMISS_DRAG_HEIGHT_RATIO;
        if (
          !event.canceled &&
          draggingSheet.get() &&
          dismissalDistance > 0 &&
          (dragDistance > dismissalDistance ||
            (dragDistance > 0 &&
              event.velocityY > constants.DISMISS_DRAG_VELOCITY_THRESHOLD))
        ) {
          scheduleOnRN(
            onDismiss,
            getFilterDropdownDragCloseDuration(
              height - dragDistance,
              height,
              reducedMotion,
              constants,
            ),
          );
          return;
        }

        dragOffset.set(
          withTiming(0, {
            duration: constants.DRAG_RETURN_DURATION_MS,
            easing: Easing.out(Easing.cubic),
          }),
        );
      },
    }),
    [
      dragOffset,
      dragStartedOnHandle,
      dragStartTranslationY,
      draggingSheet,
      onDismiss,
      reducedMotion,
      scrollGesture,
      scrollY,
      sheetHeight,
      constants,
    ],
  );
  const dragGesture = usePanGesture(panConfig);

  return { dragGesture, scrollGesture, scrollY };
}
