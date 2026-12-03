import {
  CHARGERS_DROPDOWN_CLOSE_DURATION_MS,
  CHARGERS_DROPDOWN_MIN_COLLAPSE_DURATION_MS,
} from '../constants/stationCard.constants';

export function getChargersDropdownProgress(
  dragDistance: number,
  viewportHeight: number,
) {
  'worklet';

  if (viewportHeight <= 0) return 1;

  return 1 - Math.min(1, Math.max(0, dragDistance / viewportHeight));
}

export function getChargersDropdownDragCloseDuration(
  remainingDistance: number,
  viewportHeight: number,
) {
  'worklet';

  if (viewportHeight <= 0) return CHARGERS_DROPDOWN_CLOSE_DURATION_MS;

  return Math.max(
    CHARGERS_DROPDOWN_MIN_COLLAPSE_DURATION_MS,
    CHARGERS_DROPDOWN_CLOSE_DURATION_MS *
      Math.max(0, remainingDistance) /
      viewportHeight,
  );
}
