import { useRouter } from 'expo-router';
import { BlurTargetView, type BlurViewProps } from 'expo-blur';
import { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import FilterDropdown, {
  type FilterDropdownTriggerBounds,
  type FilterDropdownValues,
} from '../../components/FilterDropdown';
import { useResponsiveUnit } from '../../responsiveDesign/responsiveDesign';
import { useFontsContext } from '../../context/FontsContext';
import { SEARCH_STATION_COLORS, SEARCH_STATION_LAYOUT } from './constants/searchStation.constants';
import SearchHeader from './components/SearchHeader';
import SearchStationList from './components/SearchStationList';
import useSearchScrollMotion from './hooks/useSearchScrollMotion';
import useSearchStations from './hooks/useSearchStations';

export default function SearchStationScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { unit } = useResponsiveUnit();
  const { fontsLoaded } = useFontsContext();
  const searchBlurTarget = useRef<NonNullable<BlurViewProps['blurTarget']>['current']>(null);
  const [query, setQuery] = useState('');
  const [measuredHeaderHeight, setMeasuredHeaderHeight] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filters, setFilters] = useState<FilterDropdownValues>({
    selectedConnectors: [],
    selectedAmenities: [],
    openedOnly: false,
    availableOnly: false,
  });
  const [filterState, setFilterState] = useState<{
    visible: boolean;
    triggerBounds: FilterDropdownTriggerBounds | null;
  }>({ visible: false, triggerBounds: null });
  const handleFilterClose = useCallback(() => {
    setFilterState((current) => ({ ...current, visible: false }));
  }, []);
  const { data, isLoading, error, refetch } = useSearchStations(query, filters);
  const headerHeight =
    measuredHeaderHeight || unit(SEARCH_STATION_LAYOUT.headerHeight);
  const {
    scrollY,
    maxScrollY,
    collapseDistance,
    collapseOffset,
    headerAnimatedStyle,
  } = useSearchScrollMotion();
  const handleSearchRowLayout = useCallback(
    (y: number) => {
      collapseDistance.set(Math.max(0, y - unit(12)));
    },
    [collapseDistance, unit],
  );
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
      <BlurTargetView ref={searchBlurTarget} style={{ flex: 1 }}>
        <SearchStationList
          data={data}
          scrollY={scrollY}
          maxScrollY={maxScrollY}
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
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: insets.top,
            zIndex: 11,
            elevation: 11,
            backgroundColor: SEARCH_STATION_COLORS.text,
          }}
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
              // elevation: 10,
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
            onOpenFilters={(triggerBounds) =>
              setFilterState({ visible: true, triggerBounds })
            }
            collapseOffset={collapseOffset}
            collapseDistance={collapseDistance}
            onSearchRowLayout={handleSearchRowLayout}
          />
        </Animated.View>
      </BlurTargetView>
      <FilterDropdown
        visible={filterState.visible}
        triggerBounds={filterState.triggerBounds}
        fontsLoaded={fontsLoaded}
        unit={unit}
        appliedValues={filters}
        onClose={handleFilterClose}
        onApply={setFilters}
        backgroundVariant="solid"
        blurTarget={searchBlurTarget}
      />
    </View>
  );
}
