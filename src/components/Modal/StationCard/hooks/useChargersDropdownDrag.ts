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
  AXIS_NONE,
  AXIS_VERTICAL,
  hasPassedDragThreshold,
} from '../helpers/cardDrag.helpers';
import {
  getChargersDropdownDragCloseDuration,
  getChargersDropdownProgress,
} from '../helpers/chargersDropdownDrag.helpers';
import type { ChargersDropdownDragOptions } from '../types/stationCard.types';

export default function useChargersDropdownDrag({
  progress,
  axisLock,
  snapping,
  viewportHeight,
  enabled,
  onCollapse,
  beginSnap,
  finishSnap,
}: ChargersDropdownDragOptions) {
  const scrollY = useSharedValue(0);
  const draggingDropdown = useSharedValue(false);
  const dragStartTranslationY = useSharedValue(0);
  const scrollAtTouchStart = useSharedValue(false);
  const scrollGesture = useNativeGesture();
  const panConfig = useMemo<Parameters<typeof usePanGesture>[0]>(
    () => ({
      enabled,
      activeOffsetY: CHARGERS_DROPDOWN_DRAG_ACTIVATION_DISTANCE,
      failOffsetX: [
        -CHARGERS_DROPDOWN_DRAG_FAIL_OFFSET_X,
        CHARGERS_DROPDOWN_DRAG_FAIL_OFFSET_X,
      ],
      simultaneousWith: scrollGesture,
      onBegin: function onBegin() {
        'worklet';
        console.log('TEMP content begin, atTop', scrollY.get() <= 0); // in onBegin

        if (snapping.get()) return;
        axisLock.set(AXIS_NONE);
        scrollAtTouchStart.set(scrollY.get() <= 0);
      },
            onActivate: (event) => {
        'worklet';
        console.log('TEMP content activate, translationY', Math.round(event.translationY)); // TEMP
        if (snapping.get()) return;
        axisLock.set(AXIS_VERTICAL);
        cancelAnimation(progress);
        dragStartTranslationY.set(0);
        draggingDropdown.set(scrollAtTouchStart.get());
      },
      onUpdate: (event) => {
        'worklet';
        if (!draggingDropdown.get() || snapping.get()) return;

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
        console.log('TEMP content end, dragging', draggingDropdown.get()); // in onDeactivate

        if (!draggingDropdown.get()) return;

        const dragDistance = Math.min(
          viewportHeight,
          Math.max(0, event.translationY - dragStartTranslationY.get()),
        );
        const shouldCollapse =
          !event.canceled &&
          viewportHeight > 0 &&
          hasPassedDragThreshold(
            dragDistance,
            Math.max(0, event.velocityY),
            viewportHeight,
            CHARGERS_DROPDOWN_COLLAPSE_HEIGHT_RATIO,
            CHARGERS_DROPDOWN_COLLAPSE_VELOCITY_THRESHOLD,
          );

        if (shouldCollapse) {
          beginSnap();
          scheduleOnRN(
            onCollapse,
            getChargersDropdownDragCloseDuration(
              viewportHeight - dragDistance,
              viewportHeight,
            ),
          );
          return;
        }

        beginSnap();
        progress.set(
          withTiming(1, {
            duration: CHARGERS_DROPDOWN_RETURN_DURATION_MS,
            easing: Easing.out(Easing.cubic),
          }, finishSnap),
        );
      },
    }),
    [
      axisLock,
      beginSnap,
      dragStartTranslationY,
      draggingDropdown,
      enabled,
      finishSnap,
      onCollapse,
      progress,
      scrollGesture,
      scrollY,
      scrollAtTouchStart,
      snapping,
      viewportHeight,
    ],
  );
  const dragGesture = usePanGesture(panConfig);

  return { dragGesture, scrollGesture, scrollY };
}
