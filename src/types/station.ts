export type StationStatus = 'active' | 'maintenance' | 'offline';

export type AvailabilityTone = 'blue' | 'green' | 'gray' | 'red';

export type ChargerPointAvailabilityStatus =
  | 'available'
  | 'one-available'
  | 'occupied';

export type StationAvailabilityLabel =
  | `${number}/${number} available`
  | 'Maintenance';

export type StationAvailabilityAccessibilityLabel =
  | `${number} of ${number} charging slots available`
  | 'Station under maintenance';

export type StationPinLabel = `${number}/${number}` | 'M';

export type StationPinAccessibilityLabel =
  | `Charging station, ${number} of ${number} slots available`
  | 'Charging station under maintenance';

export type StationCoordinate = {
  latitude: number;
  longitude: number;
};

export type ChargerPoint = {
  id: string;
  name: string;
  availableSlots: number;
  totalSlots: number;
  output: string;
  pricePerKwh: number;
  connector: string;
};

export type StationOpeningHours =
  | { is24Hours: true }
  | { opensAt: string; closesAt: string }; 


export type Station = {
  id: string;
  left: number;
  top: number;
  name: string;
  status: StationStatus;
  coordinate: StationCoordinate;
  distanceKm: number;
  idleFeeAmount: number;
  idleFeeIntervalMinutes: number;
  chargers: ChargerPoint[];
  openingHours?: StationOpeningHours;
};
