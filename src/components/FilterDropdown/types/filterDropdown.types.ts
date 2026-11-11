import type { ComponentType } from 'react';
import type { SvgProps } from 'react-native-svg';

export type FilterDropdownProps = {
  visible: boolean;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  onClose: () => void;
  onApply?: (values: FilterDropdownValues) => void;
};

export type FilterDropdownValues = {
  selectedConnectors: string[];
  selectedAmenities: string[];
  openedOnly: boolean;
  availableOnly: boolean;
};

export type FilterOption = {
  id: string;
  label: string;
  Icon: ComponentType<SvgProps>;
  multiline?: boolean;
};

export type FilterSectionProps = {
  title: string;
  options: readonly FilterOption[];
  selectedOptions: string[];
  onToggle: (optionId: string) => void;
  variant: 'connector' | 'amenity';
  fontsLoaded: boolean;
  unit: (value: number) => number;
};
