import type { Station } from '../../../../types/station';
import { STATION_CAROUSEL_LOOP_MIN_STATIONS } from '../constants/stationCarousel.constants';

export function getStationCarouselRow(
  stations: Station[],
  entryStationId: string,
  rowReady: boolean,
): Station[] {
  if (stations.length < STATION_CAROUSEL_LOOP_MIN_STATIONS) return stations;
  const entryIndex = Math.max(
    0,
    stations.findIndex((station) => station.id === entryStationId),
  );
  const rotated = [
    ...stations.slice(entryIndex),
    ...stations.slice(0, entryIndex),
  ];
  return rowReady ? rotated : rotated.slice(0, 1);
}