import { getAvailabilityCounts } from '../../../../utils/station';
import type { Station, StationCoordinate } from '../../../../types/station';
import { STATION_CAROUSEL_MAX_STATIONS } from '../constants/stationCarousel.constants';

export function getNearbyStations(
  openedStationId: string,
  stations: Station[],
  referenceCoordinate: StationCoordinate | null,
): Station[] {
  const opened =
    stations.find((station) => station.id === openedStationId);
  if (!opened) return [];
  if (!referenceCoordinate || isSwipeExcluded(opened)) return [opened];

  const eligibleStations = stations.filter(
    (station) => !isSwipeExcluded(station),
  );
  const west = eligibleStations
    .filter(
      (station) =>
        station.coordinate.longitude < referenceCoordinate.longitude,
    )
    .sort(
      (left, right) =>
        getDistance(right, referenceCoordinate) -
        getDistance(left, referenceCoordinate),
    );
  const east = eligibleStations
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

function isSwipeExcluded(station: Station) {
  const { available, total } = getAvailabilityCounts(station);
  return (
    station.status === 'maintenance' ||
    (station.status === 'active' && total > 0 && available === 0)
  );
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
