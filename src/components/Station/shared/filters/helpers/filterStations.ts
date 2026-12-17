import type { Station } from '../../../../../types/station';
import { getStationCategory } from '../../helpers/getStationCategory';
import type { StationFilterCriteria } from '../types/stationFilter.types';
import { getPlugIdsForConnector } from './getPlugIdsForConnector';
import { isStationOpenNow } from './isStationOpenNow';

function narrowChargers(station: Station, plugIds: string[]): Station | null {
  const chargers = station.chargers.filter((charger) =>
    getPlugIdsForConnector(charger.connector).some((id) =>
      plugIds.includes(id),
    ),
  );
  if (chargers.length === 0) return null;
  return chargers.length === station.chargers.length
    ? station
    : { ...station, chargers };
}

export function filterStations(
  stations: Station[],
  criteria: StationFilterCriteria,
  now: Date,
): Station[] {
  const { plugIds, openedOnly, availableOnly } = criteria;
  if (plugIds.length === 0 && !openedOnly && !availableOnly) return stations;

  const result: Station[] = [];
  for (const station of stations) {
    if (openedOnly && !isStationOpenNow(station, now)) continue;
    const narrowed =
      plugIds.length === 0 ? station : narrowChargers(station, plugIds);
    if (!narrowed) continue;
    if (availableOnly && getStationCategory(narrowed) !== 'available') continue;
    result.push(narrowed);
  }
  return result;
}