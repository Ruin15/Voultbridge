import { MIN_CLOSE_DURATION_MS, MOTION_DURATION_MS } from '../constants/filterDropdown.constants';

export function getFilterDropdownDragCloseDuration(
  remaining: number,
  sheetHeight: number,
  reducedMotion: boolean,
) {
  'worklet';

  if (reducedMotion) return 0;
  if (sheetHeight <= 0) return MOTION_DURATION_MS;

  return Math.max(
    MIN_CLOSE_DURATION_MS,
    MOTION_DURATION_MS * Math.max(0, remaining) / sheetHeight,
  );
}
