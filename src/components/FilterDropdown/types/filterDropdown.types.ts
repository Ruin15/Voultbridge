import type { ComponentType } from 'react';
import type { BlurViewProps } from 'expo-blur';
import type { SvgProps } from 'react-native-svg';

export type FilterDropdownBackgroundVariant = 'glass' | 'solid';

export type FilterDropdownTriggerBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type FilterDropdownViewportBounds = FilterDropdownTriggerBounds;

export type FilterDropdownConstants = {
  MOTION_DURATION_MS: number;
  BACKDROP_OPEN_DURATION_MS: number;
  DISMISS_DRAG_HEIGHT_RATIO: number;
  DISMISS_DRAG_VELOCITY_THRESHOLD: number;
  DRAG_RETURN_DURATION_MS: number;
  MIN_CLOSE_DURATION_MS: number;
  DRAG_ACTIVATION_DISTANCE: number;
  DRAG_FAIL_OFFSET_X: number;
  FILTER_DROPDOWN_HANDLE_HEIGHT: number;
};

export type FilterDropdownProps = {
  visible: boolean;
  triggerBounds: FilterDropdownTriggerBounds | null;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  onClose: () => void;
  appliedValues?: FilterDropdownValues;
  backgroundVariant?: FilterDropdownBackgroundVariant;
  blurTarget?: BlurViewProps['blurTarget'];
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
