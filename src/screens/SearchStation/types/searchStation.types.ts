import type {
  AvailabilityTone,
  StationAvailabilityAccessibilityLabel,
  StationAvailabilityLabel,
} from '../../../types/station';
import type { SharedValue } from 'react-native-reanimated';
import type { FilterDropdownTriggerBounds } from '../../../components/FilterDropdown/types/filterDropdown.types';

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
  onOpenFilters: (bounds: FilterDropdownTriggerBounds) => void;
  collapseOffset: SharedValue<number>;
  collapseDistance: SharedValue<number>;
  onSearchRowLayout: (y: number) => void;
};

export type DefaultStationCardProps = {
  station: SearchStationViewModel;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  onPress: () => void;
};
