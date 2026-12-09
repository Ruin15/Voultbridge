import type { ChargerPoint } from '../../../../types/station';

export function sortChargerPointsByAvailability(chargers: ChargerPoint[]) {
  return [
    ...chargers.filter((charger) => charger.availableSlots > 0),
    ...chargers.filter((charger) => charger.availableSlots <= 0),
  ];
}
