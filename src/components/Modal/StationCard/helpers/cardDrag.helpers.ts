import {
  CARD_DRAG_AXIS_LOCK_SLOP,
  CARD_DRAG_SNAP_DISTANCE_RATIO,
  CARD_DRAG_SNAP_VELOCITY_THRESHOLD,
} from '../constants/stationCard.constants';

export const AXIS_NONE = 0;
export const AXIS_HORIZONTAL = 1;
export const AXIS_VERTICAL = 2;

export function getAxisLock(
  translationX: number,
  translationY: number,
  slop = CARD_DRAG_AXIS_LOCK_SLOP,
) {
  'worklet';

  const horizontal = Math.abs(translationX);
  const vertical = Math.abs(translationY);
  if (horizontal < slop && vertical < slop) return AXIS_NONE;
  return horizontal > vertical ? AXIS_HORIZONTAL : AXIS_VERTICAL;
}

export function hasPassedDragThreshold(
  distance: number,
  velocity: number,
  travel: number,
  distanceRatio = CARD_DRAG_SNAP_DISTANCE_RATIO,
  velocityThreshold = CARD_DRAG_SNAP_VELOCITY_THRESHOLD,
) {
  'worklet';

  return (
    travel > 0 &&
    (distance >= travel * distanceRatio || velocity >= velocityThreshold)
  );
}

export function getDraggedOpenProgress(
  startOpen: boolean,
  translationY: number,
  travel: number,
) {
  'worklet';

  if (travel <= 0) return startOpen ? 1 : 0;
  const progress = startOpen
    ? 1 - Math.max(0, translationY) / travel
    : Math.max(0, -translationY) / travel;
  return Math.min(1, Math.max(0, progress));
}
