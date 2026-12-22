import type {
  AvailabilityTone,
  ChargerPoint,
  Station,
  StationCoordinate,
  StationAvailabilityAccessibilityLabel,
  StationAvailabilityLabel,
  StationStatus,
} from '../../../types/station';

export type StationDetailsViewModel = {
  id: string;
  name: string;
  status: StationStatus;
  coordinate: StationCoordinate;
  availabilityLabel: StationAvailabilityLabel;
  availabilityAccessibilityLabel: StationAvailabilityAccessibilityLabel;
  availabilityTone: AvailabilityTone;
  availableSlots: number;
  totalSlots: number;
  distanceLabel: string;
  lowestPriceLabel: string | null;
  idleFeeLabel: string;
  address?: string;
  availableHours?: string;
  imageUrls?: string[];
  startChargingDisabledReason: 'maintenance' | 'unavailable' | null;
  chargers: ChargerPoint[];
   pinStation: Station;
};
