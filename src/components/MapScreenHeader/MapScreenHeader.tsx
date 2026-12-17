import { View } from 'react-native';
import FilterBtn from '../buttons/filterBtn/filterBtn';
import SearchBtn from '../buttons/searchBtn/searchBtn';
import SelectVehicle from '../dropDowns/vehicleDropdown/selectVehicle';
import Logo from '../logoV/Logo';
import type { BlurViewProps } from 'expo-blur';
import type { FilterDropdownTriggerBounds } from '../FilterDropdown';
import type { Vehicle } from '../dropDowns/vehicleDropdown/types/selectVehicle.types';

type MapScreenHeaderProps = {
  unit: (value: number) => number;
  outerInset: number;
  contentPadding: number;
  gutter: number;
  fontsLoaded: boolean;
  mapBlurTarget: NonNullable<BlurViewProps['blurTarget']>;
  onOpenFilters: (bounds: FilterDropdownTriggerBounds) => void;
  onVehicleChange?: (vehicle: Vehicle | null) => void;
};

export default function MapScreenHeader({
  unit,
  outerInset,
  contentPadding,
  gutter,
  fontsLoaded,
  mapBlurTarget,
  onOpenFilters,
  onVehicleChange,
}: MapScreenHeaderProps) {
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        top: unit(16),
        left: outerInset,
        right: outerInset,
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingTop: unit(16),
        paddingBottom: unit(12),
        paddingHorizontal: contentPadding,
        gap: unit(8),
      }}
    >
      <Logo unit={unit} />
      <SelectVehicle
        fontsLoaded={fontsLoaded}
        gutter={gutter}
        mapBlurTarget={mapBlurTarget}
        unit={unit}
        onVehicleChange={onVehicleChange}
      />
      <SearchBtn unit={unit} blurTarget={mapBlurTarget} />
      <FilterBtn unit={unit} blurTarget={mapBlurTarget} onPress={onOpenFilters} />
    </View>
  );
}