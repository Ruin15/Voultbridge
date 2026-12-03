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
import {
  DISMISS_DRAG_HEIGHT_RATIO,
  DISMISS_DRAG_VELOCITY_THRESHOLD,
  DRAG_ACTIVATION_DISTANCE,
  DRAG_FAIL_OFFSET_X,
  DRAG_RETURN_DURATION_MS,
  FILTER_DROPDOWN_HANDLE_HEIGHT,
} from '../constants/filterDropdown.constants';
import { getFilterDropdownDragCloseDuration } from '../helpers/filterDropdown.helpers';

export default function useFilterDropdownDrag(
  dragOffset: SharedValue<number>,
  sheetHeight: SharedValue<number>,
  onDismiss: (duration: number) => void,
  reducedMotion: boolean,
) {
  const scrollY = useSharedValue(0);
  const draggingSheet = useSharedValue(false);
  const dragStartedOnHandle = useSharedValue(false);
  const dragStartTranslationY = useSharedValue(0);
  const scrollGesture = useNativeGesture();
  const panConfig = useMemo<Parameters<typeof usePanGesture>[0]>(
    () => ({
      activeOffsetY: DRAG_ACTIVATION_DISTANCE,
      failOffsetX: [-DRAG_FAIL_OFFSET_X, DRAG_FAIL_OFFSET_X],
      simultaneousWith: scrollGesture,
      onBegin: (event) => {
        'worklet';
        dragStartedOnHandle.set(event.y <= FILTER_DROPDOWN_HANDLE_HEIGHT);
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
        const dismissalDistance = height * DISMISS_DRAG_HEIGHT_RATIO;
        if (
          !event.canceled &&
          draggingSheet.get() &&
          dismissalDistance > 0 &&
          (dragDistance > dismissalDistance ||
            (dragDistance > 0 &&
              event.velocityY > DISMISS_DRAG_VELOCITY_THRESHOLD))
        ) {
          scheduleOnRN(
            onDismiss,
            getFilterDropdownDragCloseDuration(
              height - dragDistance,
              height,
              reducedMotion,
            ),
          );
          return;
        }

        dragOffset.set(
          withTiming(0, {
            duration: DRAG_RETURN_DURATION_MS,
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
    ],
  );
  const dragGesture = usePanGesture(panConfig);

  return { dragGesture, scrollGesture, scrollY };
}
