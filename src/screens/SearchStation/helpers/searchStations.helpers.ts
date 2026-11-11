import { CONNECTOR_OPTIONS } from '../../../components/FilterDropdown/constants/filterDropdown.constants';
import type { FilterDropdownValues } from '../../../components/FilterDropdown/types/filterDropdown.types';
import type { Station } from '../../../types/station';
import {
  getAvailabilityAccessibilityLabel,
  getAvailabilityCounts,
  getAvailabilityLabel,
  getAvailabilityTone,
  getLowestPricePerKwh,
  getStationDistanceLabel,
} from '../../../utils/station';
import type { SearchStationViewModel } from '../types/searchStation.types';

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function formatCurrency(value: number) {
  return `₱${value.toFixed(2)}`;
}

export function mapStationToSearchViewModel(
  station: Station,
): SearchStationViewModel {
  const counts = getAvailabilityCounts(station);
  const lowestPrice = getLowestPricePerKwh(station);
  const connectorFilterIds = station.chargers.flatMap((charger) => {
    const option = CONNECTOR_OPTIONS.find(
      ({ label }) => normalize(label) === normalize(charger.connector),
    );
    return option ? [option.id] : [];
  });

  return {
    id: station.id,
    name: station.name,
    availabilityLabel: getAvailabilityLabel(station),
    availabilityAccessibilityLabel:
      getAvailabilityAccessibilityLabel(station),
    availabilityTone: getAvailabilityTone(station),
    availableSlots: counts.available,
    totalSlots: counts.total,
    distanceLabel: getStationDistanceLabel(station),
    lowestPriceValueLabel:
      lowestPrice === null ? null : formatCurrency(lowestPrice),
    connectorFilterIds: [...new Set(connectorFilterIds)],
    powerOutputs: [...new Set(station.chargers.map(({ output }) => output))],
  };
}

export function filterSearchStations(
  stations: readonly SearchStationViewModel[],
  query: string,
  filters: FilterDropdownValues,
): SearchStationViewModel[] {
  const normalizedQuery = normalize(query);
  const selectedConnectors = new Set(filters.selectedConnectors);

  return stations.filter((station) => {
    if (
      normalizedQuery &&
      !normalize(station.name).includes(normalizedQuery)
    ) {
      return false;
    }

    if (
      selectedConnectors.size > 0 &&
      !station.connectorFilterIds.some((id) => selectedConnectors.has(id))
    ) {
      return false;
    }

    if (
      filters.availableOnly &&
      station.availabilityTone !== 'blue' &&
      station.availabilityTone !== 'green'
    ) {
      return false;
    }

    return true;
  });
}
