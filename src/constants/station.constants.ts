import type {
  AvailabilityTone,
  ChargerPointAvailabilityStatus,
  Station,
} from '../types/station';

export const STATION_TAB_EDGE_INSET = 16;

export const AVAILABILITY_BADGE_COLORS: Record<AvailabilityTone, string> = {
  blue: 'rgba(0,127,218,0.25)',
  green: 'rgba(52,167,30,0.25)',
  gray: 'rgba(50,58,63,0.12)',
  red: '#fc6e6e',
};

export const AVAILABILITY_BADGE_TEXT_COLORS: Record<AvailabilityTone, string> = {
  blue: '#323a3f',
  green: '#323a3f',
  gray: '#323a3f',
  red: '#252b2f',
};

export const STATION_PIN_COLORS: Record<AvailabilityTone, string> = {
  blue: '#007fda',
  green: '#34a71e',
  gray: '#323a3f',
  red: '#fc6e6e',
};

export const STATION_PIN_HEADER_CLEARANCE = 120;

export const CHARGER_POINT_STATUS_COLORS: Record<
  ChargerPointAvailabilityStatus,
  string
> = {
  available: 'rgba(52,167,30,0.69)',
  'one-available': 'rgba(208,191,6,0.69)',
  occupied: 'rgba(212,24,61,0.69)',
};

const createChargers = (slots: [number, number, number]) => [
  {
    id: 'point-2',
    name: 'POINT 2',
    availableSlots: slots[1],
    totalSlots: 2,
    output: '22 kW',
    pricePerKwh: 19.8,
    connector: 'Type 2',
  },
  {
    id: 'point-1',
    name: 'POINT 1',
    availableSlots: slots[0],
    totalSlots: 2,
    output: '22 kW',
    pricePerKwh: 20.8,
    connector: 'CCS2',
  },
  {
    id: 'point-3',
    name: 'POINT 3',
    availableSlots: slots[2],
    totalSlots: 2,
    output: '22 kW',
    pricePerKwh: 20.8,
    connector: 'CCS2',
  },
];

const createStation = (
  id: string,
  left: number,
  top: number,
  status: Station['status'],
  slots: [number, number, number],
  latitude: number,
  longitude: number,
): Station => ({
  id,
  left,
  top,
  name: 'ChargePod – Harbour Rd',
  status,
  coordinate: { latitude, longitude },
  distanceKm: 2.4,
  idleFeeAmount: 87.5,
  idleFeeIntervalMinutes: 5,
  chargers: createChargers(slots),
});

// Example coordinates for UI mock stations; replace with verified locations.
export const MOCK_STATIONS: Station[] = [
  createStation('north-west', 59.33, 154.66, 'active', [2, 1, 0], 14.5995, 120.9842),
  createStation('north', 198.96, 50.38, 'active', [2, 2, 2], 14.6091, 120.9876),
  createStation('east', 253.27, 265.47, 'active', [0, 0, 0], 14.5999, 121.0037),
  createStation('south-west', 121.39, 363.23, 'maintenance', [0, 0, 0], 14.5832, 120.9737),
  createStation('south-east', 292.05, 181.53, 'offline', [0, 0, 0], 14.5843, 121.003),
];
