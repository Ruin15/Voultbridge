import { View } from 'react-native';
import SelectVehicle from '../../../../components/dropDowns/vehicleDropdown/selectVehicle';
import {
  SEARCH_STATION_COLORS,
  SEARCH_STATION_LAYOUT,
} from '../../constants/searchStation.constants';
import type { SearchHeaderProps } from '../../types/searchStation.types';
import SearchRow from './components/SearchRow';
import TitleRow from './components/TitleRow';

export default function SearchHeader({
  query,
  fontsLoaded,
  unit,
  onQueryChange,
  onBack,
  onOpenFilters,
  collapseOffset,
  collapseDistance,
  onSearchRowLayout,
}: SearchHeaderProps) {
  return (
    <View
      style={{
        paddingHorizontal: unit(SEARCH_STATION_LAYOUT.pageInset),
        paddingTop: unit(12),
        paddingBottom: unit(12),
        gap: unit(SEARCH_STATION_LAYOUT.sectionGap),
        borderBottomWidth: 0.5,
        borderBottomColor: SEARCH_STATION_COLORS.divider,
      }}
    >
      <TitleRow fontsLoaded={fontsLoaded} unit={unit} onBack={onBack} />
      <SelectVehicle
        fontsLoaded={fontsLoaded}
        gutter={unit(SEARCH_STATION_LAYOUT.pageInset * 2)}
        mapBlurTarget={undefined}
        unit={unit}
      />
      <SearchRow
        query={query}
        fontsLoaded={fontsLoaded}
        unit={unit}
        onQueryChange={onQueryChange}
        onOpenFilters={onOpenFilters}
        collapseOffset={collapseOffset}
        collapseDistance={collapseDistance}
        onSearchRowLayout={onSearchRowLayout}
      />
    </View>
  );
}
