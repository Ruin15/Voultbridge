import type { Station } from '../../../../types/station';

export function getNearbyStations(
  openedStationId: string,
  stations: Station[],
): Station[] {
  const opened =
    stations.find((station) => station.id === openedStationId);
  if (!opened) return [];
  return [
    opened,
    ...stations
      .filter((station) => station.id !== openedStationId)
      .sort((left, right) =>
        getDistance(opened, left) - getDistance(opened, right),
      ),
  ];
}

function getDistance(left: Station, right: Station) {
  const latitudeDelta = right.coordinate.latitude - left.coordinate.latitude;
  const longitudeDelta = right.coordinate.longitude - left.coordinate.longitude;
  return latitudeDelta * latitudeDelta + longitudeDelta * longitudeDelta;
}
