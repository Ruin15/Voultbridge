import type {
  AppliedFilterValues,
  StationFilterCriteria,
} from '../types/stationFilter.types';
import { getPlugIdsForConnector } from './getPlugIdsForConnector';

// Applied plugs win. Otherwise the vehicle's plug. Otherwise no plug filter.
export function resolveStationFilterCriteria(
  applied: AppliedFilterValues,
  vehicleConnector: string | null,
): StationFilterCriteria {
  const plugIds =
    applied.selectedConnectors.length > 0
      ? applied.selectedConnectors
      : vehicleConnector
        ? [...getPlugIdsForConnector(vehicleConnector)]
        : [];

  return {
    plugIds,
    openedOnly: applied.openedOnly,
    availableOnly: applied.availableOnly,
  };
}