import type { Station } from '../../../../types/station';
import { getAvailabilityTone, getPinLabel } from '../../../../utils/station';

// Changes whenever the pin's text or color changes, so the map redraws it.
export function getStationPinKey(station: Station) {
  return `${station.id}|${getPinLabel(station)}|${getAvailabilityTone(station)}`;
}