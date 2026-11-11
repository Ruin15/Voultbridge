import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
} from '@expo-google-fonts/poppins';
import { useFonts } from 'expo-font';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import FilterDropdown, {
  type FilterDropdownValues,
} from '../../components/FilterDropdown';
import { useResponsiveUnit } from '../../responsiveDesign/responsiveDesign';
import { SEARCH_STATION_COLORS, SEARCH_STATION_LAYOUT } from './constants/searchStation.constants';
import SearchHeader from './components/SearchHeader';
import SearchStationList from './components/SearchStationList';
import useSearchScrollMotion from './hooks/useSearchScrollMotion';
import useSearchStations from './hooks/useSearchStations';

export default function SearchStationScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { unit } = useResponsiveUnit();
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
  });
  const [query, setQuery] = useState('');
  const [measuredHeaderHeight, setMeasuredHeaderHeight] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filters, setFilters] = useState<FilterDropdownValues>({
    selectedConnectors: [],
    selectedAmenities: [],
    openedOnly: false,
    availableOnly: false,
  });
  const [filtersVisible, setFiltersVisible] = useState(false);
  const { data, isLoading, error, refetch } = useSearchStations(query, filters);
  const headerHeight =
    measuredHeaderHeight || unit(SEARCH_STATION_LAYOUT.headerHeight);
  const { scrollY, headerAnimatedStyle } = useSearchScrollMotion({
    headerHeight,
    unit,
  });
  const refreshStations = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: SEARCH_STATION_COLORS.background,
      }}
    >
      <SearchStationList
        data={data}
        scrollY={scrollY}
        topInset={insets.top}
        bottomInset={insets.bottom}
        headerHeight={headerHeight}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        error={error}
        query={query}
        fontsLoaded={fontsLoaded}
        unit={unit}
        onRefresh={() => void refreshStations()}
        onRetry={() => void refetch()}
        onStationPress={(id) =>
          router.push({ pathname: '/station/[id]', params: { id } })
        }
      />
      <Animated.View
        onLayout={(event) =>
          setMeasuredHeaderHeight(event.nativeEvent.layout.height)
        }
        style={[
          {
            position: 'absolute',
            top: insets.top,
            left: 0,
            right: 0,
            zIndex: 10,
            elevation: 10,
            backgroundColor: SEARCH_STATION_COLORS.background,
          },
          headerAnimatedStyle,
        ]}
      >
        <SearchHeader
          query={query}
          fontsLoaded={fontsLoaded}
          unit={unit}
          onQueryChange={setQuery}
          onBack={() => router.back()}
          onOpenFilters={() => setFiltersVisible(true)}
        />
      </Animated.View>
      <FilterDropdown
        visible={filtersVisible}
        fontsLoaded={fontsLoaded}
        unit={unit}
        onClose={() => setFiltersVisible(false)}
        onApply={setFilters}
      />
    </View>
  );
}
