import {
  getAvailabilityAccessibilityLabel,
  getAvailabilityLabel,
  getAvailabilityTone,
  getAvailableSlotCount,
  getStationDistanceLabel,
  getStationIdleFeeLabel,
  getStationLowestPriceLabel,
} from '../../../../utils/station';
import type { Station } from '../../../../types/station';

export function getStationCardSummary(station: Station) {
  const tone = getAvailabilityTone(station);
  const availabilityLabel = getAvailabilityLabel(station);
  const accessibilityLabel = getAvailabilityAccessibilityLabel(station);
  const availableSlots = getAvailableSlotCount(station);
  const disabledReason: 'maintenance' | 'unavailable' | null =
    station.status === 'maintenance'
      ? 'maintenance'
      : availableSlots === 0
        ? 'unavailable'
        : null;

  return {
    tone,
    availabilityLabel,
    accessibilityLabel,
    distanceLabel: getStationDistanceLabel(station),
    lowestPriceLabel: getStationLowestPriceLabel(station),
    idleFeeLabel: getStationIdleFeeLabel(station),
    disabledReason,
  };
}
