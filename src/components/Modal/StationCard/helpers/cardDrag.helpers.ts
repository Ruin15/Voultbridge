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
  slop?: number,
) {
  'worklet';

  const axisLockSlop = slop ?? CARD_DRAG_AXIS_LOCK_SLOP;
  const horizontal = Math.abs(translationX);
  const vertical = Math.abs(translationY);
  if (horizontal < axisLockSlop && vertical < axisLockSlop) return AXIS_NONE;
  return horizontal > vertical ? AXIS_HORIZONTAL : AXIS_VERTICAL;
}

export function hasPassedDragThreshold(
  distance: number,
  velocity: number,
  travel: number,
  distanceRatio?: number,
  velocityThreshold?: number,
) {
  'worklet';

  const snapDistanceRatio =
    distanceRatio ?? CARD_DRAG_SNAP_DISTANCE_RATIO;
  const snapVelocityThreshold =
    velocityThreshold ?? CARD_DRAG_SNAP_VELOCITY_THRESHOLD;
  return (
    travel > 0 &&
    (distance >= travel * snapDistanceRatio ||
      velocity >= snapVelocityThreshold)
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
