import { useRef } from 'react';
import { FONT_FAMILIES } from '@/constants/fonts';
import { RefreshControl, Text, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import { AnimatedScrollView } from '@/components/ui/AnimatedScrollView';
import type { SearchStationViewModel } from '../../types/searchStation.types';
import {
  SEARCH_STATION_COLORS,
  SEARCH_STATION_LAYOUT,
} from '../../constants/searchStation.constants';
import DefaultStationCard from '../DefaultStationCard';
import SearchEmptyState from '../SearchEmptyState';

type SearchStationListProps = {
  data: SearchStationViewModel[];
  scrollY: SharedValue<number>;
  maxScrollY: SharedValue<number>;
  topInset: number;
  bottomInset: number;
  headerHeight: number;
  isLoading: boolean;
  isRefreshing: boolean;
  error: Error | null;
  query: string;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  onRefresh: () => void;
  onRetry: () => void;
  onStationPress: (stationId: string) => void;
};

export default function SearchStationList({
  data,
  scrollY,
  maxScrollY,
  topInset,
  bottomInset,
  headerHeight,
  isLoading,
  isRefreshing,
  error,
  query,
  fontsLoaded,
  unit,
  onRefresh,
  onRetry,
  onStationPress,
}: SearchStationListProps) {
  const scrollMetrics = useRef({ contentHeight: 0, viewportHeight: 0 });

  return (
    <AnimatedScrollView
      scrollY={scrollY}
      onContentSizeChange={(_, contentHeight) => {
        scrollMetrics.current.contentHeight = contentHeight;
        maxScrollY.set(
          Math.max(
            0,
            contentHeight - scrollMetrics.current.viewportHeight,
          ),
        );
      }}
      onLayout={(event) => {
        const viewportHeight = event.nativeEvent.layout.height;
        scrollMetrics.current.viewportHeight = viewportHeight;
        maxScrollY.set(
          Math.max(
            0,
            scrollMetrics.current.contentHeight - viewportHeight,
          ),
        );
      }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={onRefresh}
          tintColor={SEARCH_STATION_COLORS.accent}
        />
      }
      style={{ flex: 1 }}
      contentContainerStyle={{ flexGrow: 1 }}
    >
      <View style={{ height: topInset + headerHeight }} />
      <View
        style={{
          flexGrow: 1,
          paddingHorizontal: unit(SEARCH_STATION_LAYOUT.pageInset),
          paddingBottom: bottomInset + unit(SEARCH_STATION_LAYOUT.pageInset),
        }}
      >
        <Text
          style={{
            marginTop: unit(12),
            marginBottom: unit(8),
            color: SEARCH_STATION_COLORS.mutedText,
            fontFamily: fontsLoaded ? FONT_FAMILIES.secondarySemibold : undefined,
            fontSize: unit(10),
            letterSpacing: unit(1),
            textTransform: 'uppercase',
          }}
        >
          Other stations
        </Text>
        {data.length === 0 ? (
          <SearchEmptyState
            error={error}
            isLoading={isLoading}
            query={query}
            fontsLoaded={fontsLoaded}
            unit={unit}
            onRetry={onRetry}
          />
        ) : (
          data.map((station) => (
            <View
              key={station.id}
              style={{ marginBottom: unit(SEARCH_STATION_LAYOUT.cardGap) }}
            >
              <DefaultStationCard
                station={station}
                fontsLoaded={fontsLoaded}
                unit={unit}
                onPress={() => onStationPress(station.id)}
              />
            </View>
          ))
        )}
      </View>
    </AnimatedScrollView>
  );
}
