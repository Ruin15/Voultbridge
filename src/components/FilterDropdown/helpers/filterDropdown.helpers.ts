import * as defaultConstants from '../constants/filterDropdown.constants';
import type { FilterDropdownConstants } from '../types/filterDropdown.types';

export function getFilterDropdownDragCloseDuration(
  remaining: number,
  sheetHeight: number,
  reducedMotion: boolean,
  constants: FilterDropdownConstants = defaultConstants,
) {
  'worklet';

  if (reducedMotion) return 0;
  if (sheetHeight <= 0) return constants.MOTION_DURATION_MS;

  return Math.max(
    constants.MIN_CLOSE_DURATION_MS,
    constants.MOTION_DURATION_MS * Math.max(0, remaining) / sheetHeight,
  );
}
