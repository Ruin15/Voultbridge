import type {
  AvailabilityTone,
  ChargerPoint,
  ChargerPointAvailabilityStatus,
  Station,
  StationCoordinate,
  StationAvailabilityAccessibilityLabel,
  StationAvailabilityLabel,
  StationPinAccessibilityLabel,
  StationPinLabel,
} from '../types/station';

export function getAvailabilityCounts(station: Station) {
  return station.chargers.reduce(
    (counts, charger) => ({
      available: counts.available + charger.availableSlots,
      total: counts.total + charger.totalSlots,
    }),
    { available: 0, total: 0 },
  );
}

export function getAvailableSlotCount(station: Station) {
  return getAvailabilityCounts(station).available;
}

export function getLowestPricePerKwh(station: Station) {
  if (station.chargers.length === 0) return null;
  return Math.min(...station.chargers.map((charger) => charger.pricePerKwh));
}

export function getStationDistanceLabel(station: Station) {
  return `${station.distanceKm.toFixed(1)} km away`;
}

export function getStationLowestPriceLabel(station: Station) {
  const price = getLowestPricePerKwh(station);
  return price === null ? null : `Lowest price ₱${price.toFixed(2)}/kWh`;
}

export function getStationIdleFeeLabel(station: Station) {
  return `₱${station.idleFeeAmount.toFixed(2)} idle fee per ${station.idleFeeIntervalMinutes}min.`;
}

export function getGoogleMapsDirectionsUrl({
  latitude,
  longitude,
}: StationCoordinate) {
  const destination = encodeURIComponent(`${latitude},${longitude}`);
  return `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
}

export function getAvailabilityTone(station: Station): AvailabilityTone {
  if (station.status === 'maintenance') return 'red';
  if (station.status === 'offline') return 'gray';

  const { available, total } = getAvailabilityCounts(station);
  if (available === 0) return 'gray';
  if (available === total) return 'blue';
  return 'green';
}

export function getAvailabilityLabel(
  station: Station,
): StationAvailabilityLabel {
  if (station.status === 'maintenance') return 'Maintenance';

  const { available, total } = getAvailabilityCounts(station);
  return `${available}/${total} available`;
}

export function getAvailabilityAccessibilityLabel(
  station: Station,
): StationAvailabilityAccessibilityLabel {
  if (station.status === 'maintenance') return 'Station under maintenance';

  const { available, total } = getAvailabilityCounts(station);
  return `${available} of ${total} charging slots available`;
}

export function getPinLabel(station: Station): StationPinLabel {
  if (station.status === 'maintenance') return 'M';

  const { available, total } = getAvailabilityCounts(station);
  return `${available}/${total}`;
}

export function getPinAccessibilityLabel(
  station: Station,
): StationPinAccessibilityLabel {
  if (station.status === 'maintenance') {
    return 'Charging station under maintenance';
  }

  const { available, total } = getAvailabilityCounts(station);
  return `Charging station, ${available} of ${total} slots available`;
}

export function getChargerPointStatus(
  charger: ChargerPoint,
): ChargerPointAvailabilityStatus | null {
  if (
    charger.totalSlots > 0 &&
    charger.availableSlots === charger.totalSlots
  ) {
    return 'available';
  }
  if (charger.availableSlots === 1 && charger.totalSlots > 1) {
    return 'one-available';
  }
  if (charger.availableSlots === 0) return 'occupied';
  return null;
}
