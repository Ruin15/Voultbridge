import type { Station } from '../../../types/station';
import {
  getAvailabilityAccessibilityLabel,
  getAvailabilityCounts,
  getAvailabilityLabel,
  getAvailabilityTone,
  getLowestPricePerKwh,
  getStationDistanceLabel,
  getStationIdleFeeLabel,
} from '../../../utils/station';
import type { StationDetailsViewModel } from '../types/stationDetails.types';

export function mapStationToDetailsViewModel(
  station: Station,
): StationDetailsViewModel {
  const counts = getAvailabilityCounts(station);
  const startChargingDisabledReason =
    station.status === 'maintenance'
      ? 'maintenance'
      : counts.available === 0
        ? 'unavailable'
        : null;
  const lowestPrice = getLowestPricePerKwh(station);

  return {
    id: station.id,
    name: station.name,
    status: station.status,
    coordinate: station.coordinate,
    availabilityLabel: getAvailabilityLabel(station),
    availabilityAccessibilityLabel:
      getAvailabilityAccessibilityLabel(station),
    availabilityTone: getAvailabilityTone(station),
    availableSlots: counts.available,
    totalSlots: counts.total,
    distanceLabel: getStationDistanceLabel(station),
    lowestPriceLabel:
      lowestPrice === null ? null : `₱${lowestPrice.toFixed(2)}/kWh`,
    idleFeeLabel: getStationIdleFeeLabel(station),
    startChargingDisabledReason,
    chargers: station.chargers,
    pinStation: station,
  };
}
