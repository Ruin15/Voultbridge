import { usePanGesture } from 'react-native-gesture-handler';
import {
  cancelAnimation,
  Easing,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

const DRAG_ACTIVATION_DISTANCE = -8;
const DISMISS_DRAG_HEIGHT_RATIO = 0.2;
const DRAG_RETURN_DURATION_MS = 220;

export default function useFilterDropdownDrag(
  dragOffset: SharedValue<number>,
  sheetHeight: SharedValue<number>,
  onDismiss: () => void,
) {
  return usePanGesture({
    activeOffsetY: DRAG_ACTIVATION_DISTANCE,
    failOffsetX: [-20, 20],
    onActivate: () => {
      cancelAnimation(dragOffset);
      dragOffset.set(0);
    },
    onUpdate: (event) => {
      dragOffset.set(
        Math.min(sheetHeight.get(), Math.max(0, event.translationY)),
      );
    },
    onDeactivate: (event) => {
      const dismissalDistance = sheetHeight.get() * DISMISS_DRAG_HEIGHT_RATIO;
      if (
        !event.canceled &&
        dismissalDistance > 0 &&
        event.translationY > dismissalDistance
      ) {
        scheduleOnRN(onDismiss);
        return;
      }

      dragOffset.set(
        withTiming(0, {
          duration: DRAG_RETURN_DURATION_MS,
          easing: Easing.out(Easing.cubic),
        }),
      );
    },
  });
}
