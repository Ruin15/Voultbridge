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
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import {
  CHARGERS_DROPDOWN_COLLAPSE_HEIGHT_RATIO,
  CHARGERS_DROPDOWN_COLLAPSE_VELOCITY_THRESHOLD,
  CHARGERS_DROPDOWN_DRAG_ACTIVATION_DISTANCE,
  CHARGERS_DROPDOWN_DRAG_FAIL_OFFSET_X,
  CHARGERS_DROPDOWN_RETURN_DURATION_MS,
} from '../constants/stationCard.constants';
import {
  getChargersDropdownDragCloseDuration,
  getChargersDropdownProgress,
} from '../helpers/chargersDropdownDrag.helpers';
import type { ChargersDropdownDragOptions } from '../types/stationCard.types';

export default function useChargersDropdownDrag({
  progress,
  viewportHeight,
  onCollapse,
}: ChargersDropdownDragOptions) {
  const scrollY = useSharedValue(0);
  const draggingDropdown = useSharedValue(false);
  const dragStartTranslationY = useSharedValue(0);
  const scrollGesture = useNativeGesture();
  const panConfig = useMemo<Parameters<typeof usePanGesture>[0]>(
    () => ({
      activeOffsetY: CHARGERS_DROPDOWN_DRAG_ACTIVATION_DISTANCE,
      failOffsetX: [
        -CHARGERS_DROPDOWN_DRAG_FAIL_OFFSET_X,
        CHARGERS_DROPDOWN_DRAG_FAIL_OFFSET_X,
      ],
      simultaneousWith: scrollGesture,
      onActivate: () => {
        'worklet';
        cancelAnimation(progress);
        dragStartTranslationY.set(0);
        draggingDropdown.set(scrollY.get() <= 0);
      },
      onUpdate: (event) => {
        'worklet';
        if (!draggingDropdown.get()) {
          if (scrollY.get() > 0) return;
          dragStartTranslationY.set(event.translationY);
          draggingDropdown.set(true);
          return;
        }

        const dragDistance = Math.min(
          viewportHeight,
          Math.max(0, event.translationY - dragStartTranslationY.get()),
        );
        progress.set(
          getChargersDropdownProgress(dragDistance, viewportHeight),
        );
      },
      onDeactivate: (event) => {
        'worklet';
        if (!draggingDropdown.get()) return;

        const dragDistance = Math.min(
          viewportHeight,
          Math.max(0, event.translationY - dragStartTranslationY.get()),
        );
        const shouldCollapse =
          !event.canceled &&
          viewportHeight > 0 &&
          (dragDistance >
            viewportHeight * CHARGERS_DROPDOWN_COLLAPSE_HEIGHT_RATIO ||
            (dragDistance > 0 &&
              event.velocityY >
                CHARGERS_DROPDOWN_COLLAPSE_VELOCITY_THRESHOLD));

        if (shouldCollapse) {
          scheduleOnRN(
            onCollapse,
            getChargersDropdownDragCloseDuration(
              viewportHeight - dragDistance,
              viewportHeight,
            ),
          );
          return;
        }

        progress.set(
          withTiming(1, {
            duration: CHARGERS_DROPDOWN_RETURN_DURATION_MS,
            easing: Easing.out(Easing.cubic),
          }),
        );
      },
    }),
    [
      dragStartTranslationY,
      draggingDropdown,
      onCollapse,
      progress,
      scrollGesture,
      scrollY,
      viewportHeight,
    ],
  );
  const dragGesture = usePanGesture(panConfig);

  return { dragGesture, scrollGesture, scrollY };
}
