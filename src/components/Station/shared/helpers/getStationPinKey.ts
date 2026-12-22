import type { Station } from '../../../../types/station';
import { getAvailabilityTone, getPinLabel } from '../../../../utils/station';

export function getStationPinKey(
  station: Station,
  selected: boolean,
): string {
  return `${station.id}|${getPinLabel(station)}|${getAvailabilityTone(station)}|${selected ? 'selected' : 'idle'}`;
}

export default getStationPinKey;