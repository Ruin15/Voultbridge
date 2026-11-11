import type {
  AvailabilityTone,
  StationAvailabilityAccessibilityLabel,
  StationAvailabilityLabel,
} from '../../../types/station';

export type SearchStationViewModel = {
  id: string;
  name: string;
  availabilityLabel: StationAvailabilityLabel;
  availabilityAccessibilityLabel: StationAvailabilityAccessibilityLabel;
  availabilityTone: AvailabilityTone;
  availableSlots: number;
  totalSlots: number;
  distanceLabel: string;
  lowestPriceValueLabel: string | null;
  connectorFilterIds: string[];
  powerOutputs: string[];
};

export type SearchHeaderProps = {
  query: string;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  onQueryChange: (value: string) => void;
  onBack: () => void;
  onOpenFilters: () => void;
};

export type DefaultStationCardProps = {
  station: SearchStationViewModel;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  onPress: () => void;
};
