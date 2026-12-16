import type { Station, StationCoordinate } from '../../../../types/station';
import { STATION_CAROUSEL_MAX_STATIONS } from '../constants/stationCarousel.constants';
import { getStationCategory } from './getStationCategory';

export function getNearbyStations(
  openedStationId: string,
  stations: Station[],
  referenceCoordinate: StationCoordinate | null,
): Station[] {
  const opened = stations.find((station) => station.id === openedStationId);
  if (!opened) return [];
  if (!referenceCoordinate) return [opened];

  const openedCategory = getStationCategory(opened);
  const sameCategory = stations.filter(
    (station) => getStationCategory(station) === openedCategory,
  );

  const west = sameCategory
    .filter(
      (station) =>
        station.coordinate.longitude < referenceCoordinate.longitude,
    )
    .sort(
      (left, right) =>
        getDistance(right, referenceCoordinate) -
        getDistance(left, referenceCoordinate),
    );
  const east = sameCategory
    .filter(
      (station) =>
        station.coordinate.longitude >= referenceCoordinate.longitude,
    )
    .sort(
      (left, right) =>
        getDistance(left, referenceCoordinate) -
        getDistance(right, referenceCoordinate),
    );

  return [...west, ...east].slice(0, STATION_CAROUSEL_MAX_STATIONS);
}

function getDistance(
  station: Station,
  referenceCoordinate: StationCoordinate,
) {
  const latitudeDelta =
    referenceCoordinate.latitude - station.coordinate.latitude;
  const longitudeDelta =
    referenceCoordinate.longitude - station.coordinate.longitude;
  return latitudeDelta * latitudeDelta + longitudeDelta * longitudeDelta;
}