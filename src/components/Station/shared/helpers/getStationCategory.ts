import { getAvailabilityCounts } from '../../../../utils/station';
import type { Station } from '../../../../types/station';
import type { StationCategory } from '../types/stationShared.types';

export function getStationCategory(station: Station): StationCategory {
  if (station.status === 'maintenance') return 'maintenance';
  if (station.status === 'offline') return 'full';
  const { available, total } = getAvailabilityCounts(station);
  return total > 0 && available === 0 ? 'full' : 'available';
}