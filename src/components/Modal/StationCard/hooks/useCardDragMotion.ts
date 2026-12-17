import { useMemo } from 'react';
import { usePanGesture } from 'react-native-gesture-handler';
import {
  cancelAnimation,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import {
  CARD_DRAG_AXIS_LOCK_SLOP,
  CARD_DRAG_SPRING,
  CARD_DRAG_START_TRANSLATE_Y_RATIO,
  CHARGERS_DROPDOWN_DRAG_FAIL_OFFSET_X,
} from '../constants/stationCard.constants';
import {
  AXIS_NONE,
  AXIS_VERTICAL,
  getAxisLock,
  getDraggedOpenProgress,
  hasPassedDragThreshold,
} from '../helpers/cardDrag.helpers';
import { getChargersDropdownDragCloseDuration } from '../helpers/chargersDropdownDrag.helpers';

type CardDragMotionOptions = {
  openProgress: SharedValue<number>;
  cardProgress: SharedValue<number>;
  cardHeight: SharedValue<number>;
  axisLock: SharedValue<number>;
  snapping: SharedValue<boolean>;
  openTravel: number;
  enabled: boolean;
  onExpand: () => void;
  onCollapse: (durationMs: number) => void;
  onClose: () => void;
  beginSnap: () => void;
  finishSnap: (finished?: boolean) => void;
};

export default function useCardDragMotion({
  openProgress,
  cardProgress,
  cardHeight,
  axisLock,
  snapping,
  openTravel,
  enabled,
  onExpand,
  onCollapse,
  onClose,
  beginSnap,
  finishSnap,
}: CardDragMotionOptions) {
  const startOpen = useSharedValue(false);
  const dragging = useSharedValue(false);
  const panConfig = useMemo<Parameters<typeof usePanGesture>[0]>(
    () => ({
      enabled,
      activeOffsetY: [-CARD_DRAG_AXIS_LOCK_SLOP, CARD_DRAG_AXIS_LOCK_SLOP],
      failOffsetX: [
        -CHARGERS_DROPDOWN_DRAG_FAIL_OFFSET_X,
        CHARGERS_DROPDOWN_DRAG_FAIL_OFFSET_X,
      ],
      onBegin: function onBegin() {
        'worklet';
  console.log('TEMP header begin, snapping', snapping.get()); // in onBegin

        if (!snapping.get()) axisLock.set(AXIS_NONE);
      },
            onActivate: function onActivate(event) {
        'worklet';
        console.log('TEMP header activate, translationY', Math.round(event.translationY)); // TEMP
        if (snapping.get()) return;
        axisLock.set(AXIS_VERTICAL);
        cancelAnimation(openProgress);
        cancelAnimation(cardProgress);
        startOpen.set(openProgress.get() >= 0.5);
        dragging.set(true);
      },
      onUpdate: function onUpdate(event) {
        'worklet';
        if (!dragging.get() || snapping.get()) return;
        const axis = axisLock.get();
        if (axis === AXIS_NONE) {
          axisLock.set(
            getAxisLock(event.translationX, event.translationY),
          );
        }
        if (axisLock.get() !== AXIS_VERTICAL) return;

        if (startOpen.get()) {
          openProgress.set(
            getDraggedOpenProgress(true, event.translationY, openTravel),
          );
        } else if (event.translationY < 0) {
          openProgress.set(
            getDraggedOpenProgress(false, event.translationY, openTravel),
          );
        } else {
          const height = cardHeight.get();
          const travel = height * CARD_DRAG_START_TRANSLATE_Y_RATIO;
          if (travel > 0) {
            cardProgress.set(Math.max(0, 1 - Math.max(0, event.translationY) / travel));
          }
        }
      },
      onDeactivate: function onDeactivate(event) {
        'worklet';
  console.log('TEMP header end, dragging', dragging.get(), 'canceled', event.canceled); // in onDeactivate

        if (!dragging.get()) return;
        dragging.set(false);
        if (axisLock.get() !== AXIS_VERTICAL) return;

        const wasOpen = startOpen.get();
        if (event.canceled) {
          beginSnap();
          if (wasOpen) {
            openProgress.set(withSpring(1, CARD_DRAG_SPRING, finishSnap));
          } else if (event.translationY < 0) {
            openProgress.set(withSpring(0, CARD_DRAG_SPRING, finishSnap));
          } else {
            cardProgress.set(
              withSpring(1, CARD_DRAG_SPRING, finishSnap),
            );
          }
          return;
        }
        const distance = wasOpen
          ? Math.max(0, event.translationY)
          : Math.max(0, -event.translationY);
        const velocity = wasOpen
          ? Math.max(0, event.velocityY)
          : Math.max(0, -event.velocityY);
        if (wasOpen && event.translationY <= 0) return;
        if (!wasOpen && event.translationY > 0) {
          const height = cardHeight.get();
          const shouldClose = hasPassedDragThreshold(
            event.translationY,
            Math.max(0, event.velocityY),
            height,
          );
          if (shouldClose && !event.canceled) {
            beginSnap();
            scheduleOnRN(onClose);
            return;
          }
          beginSnap();
          cardProgress.set(withSpring(1, CARD_DRAG_SPRING, finishSnap));
          return;
        }

        const shouldToggle = hasPassedDragThreshold(
          distance,
          velocity,
          openTravel,
        );
        if (shouldToggle && !event.canceled) {
          beginSnap();
          if (wasOpen) {
            scheduleOnRN(
              onCollapse,
              getChargersDropdownDragCloseDuration(
                openTravel - distance,
                openTravel,
              ),
            );
          } else {
            scheduleOnRN(onExpand);
          }
          return;
        }

        beginSnap();
        openProgress.set(
          withSpring(wasOpen ? 1 : 0, CARD_DRAG_SPRING, finishSnap),
        );
      },
    }),
    [
      axisLock,
      beginSnap,
      cardHeight,
      cardProgress,
      enabled,
      finishSnap,
      onClose,
      onCollapse,
      onExpand,
      openProgress,
      openTravel,
      snapping,
      startOpen,
      dragging,
    ],
  );

  return usePanGesture(panConfig);
}
