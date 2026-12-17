// TEMPORARY SAMPLE DATA: delete this folder when real station data exists.
import type { Station, StationCoordinate, ChargerPoint } from '../../../types/station';
import { SAMPLE_STATION_OFFSETS } from '../constants/sampleStations.constants';

const METERS_PER_LATITUDE = 111320;

export function buildSampleStations(user: StationCoordinate): Station[] {
  return SAMPLE_STATION_OFFSETS.map((sample, stationIndex) => {
    const latitudeMeters =
      sample.north / METERS_PER_LATITUDE;
    const longitudeMeters =
      sample.east /
      (METERS_PER_LATITUDE * Math.cos((user.latitude * Math.PI) / 180));
    const chargers: ChargerPoint[] = sample.slots.map((availableSlots, index) => ({
      id: `${sample.id}-charger-${index + 1}`,
      name: `POINT ${index + 1}`,
      availableSlots,
      totalSlots: 2,
      output: index % 2 === 0 ? '22 kW' : '11 kW',
      pricePerKwh: 18 + stationIndex + index,
      connector: index % 2 === 0 ? 'Type 2' : 'CCS2',
    }));
    return {
      id: sample.id,
      left: 120 + stationIndex * 42,
      top: 180 + stationIndex * 55,
      name: sample.name,
      status: sample.status,
      coordinate: {
        latitude: user.latitude + latitudeMeters,
        longitude: user.longitude + longitudeMeters,
      },
      distanceKm: Math.max(
        0.1,
        Math.round(Math.hypot(sample.north, sample.east) / 100) / 10,
      ),
      idleFeeAmount: 50,
      idleFeeIntervalMinutes: 10,
      chargers,
      openingHours: sample.openingHours,
    };
  });
}
