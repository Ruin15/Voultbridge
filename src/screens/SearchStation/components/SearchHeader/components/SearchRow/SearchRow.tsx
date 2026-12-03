import { FONT_FAMILIES } from '@/constants/fonts';
import { ListFilter, Search } from 'lucide-react-native';
import { Pressable, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import useFilterTriggerMeasurement from '../../../../../../hooks/useFilterTriggerMeasurement';
import {
  SEARCH_STATION_COLORS,
  SEARCH_STATION_LAYOUT,
} from '../../../../constants/searchStation.constants';
import type { SearchHeaderProps } from '../../../../types/searchStation.types';

type SearchRowProps = Pick<
  SearchHeaderProps,
  | 'query'
  | 'fontsLoaded'
  | 'unit'
  | 'onQueryChange'
  | 'onOpenFilters'
  | 'collapseOffset'
  | 'collapseDistance'
  | 'onSearchRowLayout'
>;

export default function SearchRow({
  query,
  fontsLoaded,
  unit,
  onQueryChange,
  onOpenFilters,
  collapseOffset,
  collapseDistance,
  onSearchRowLayout,
}: SearchRowProps) {
  const regularFont = fontsLoaded ? FONT_FAMILIES.secondaryRegular : undefined;
  const filterSize = unit(SEARCH_STATION_LAYOUT.filterButtonSize);
  const filterGap = unit(8);
  const { triggerRef, measureAndOpen } = useFilterTriggerMeasurement(onOpenFilters);
  const filterAnimatedStyle = useAnimatedStyle(() => {
    const distance = collapseDistance.get();
    const progress =
      distance > 0
        ? Math.min(1, Math.max(0, collapseOffset.get() / distance))
        : 0;
    const isHidden = progress >= 1;

    return {
      width: filterSize * (1 - progress),
      height: filterSize,
      marginLeft: filterGap * (1 - progress),
      opacity: 1 - progress,
      pointerEvents: isHidden ? 'none' : 'auto',
      display: isHidden ? 'none' : 'flex',
    };
  }, [collapseDistance, collapseOffset, filterGap, filterSize]);

  return (
    <View
      onLayout={(event) =>
        onSearchRowLayout(event.nativeEvent.layout.y)
      }
      style={{ flexDirection: 'row', alignItems: 'center' }}
    >
      <View
        style={{
          flex: 1,
          minWidth: 0,
          height: unit(SEARCH_STATION_LAYOUT.inputHeight),
          flexDirection: 'row',
          alignItems: 'center',
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: SEARCH_STATION_COLORS.border,
          borderRadius: unit(100),
          backgroundColor: '#fafafa',
        }}
      >
        <TextInput
          accessibilityLabel="Search stations by name"
          autoCapitalize="none"
          onChangeText={onQueryChange}
          placeholder="Search stations..."
          placeholderTextColor="rgba(50,58,63,0.32)"
          returnKeyType="search"
          style={{
            flex: 1,
            minWidth: 0,
            paddingLeft: unit(12),
            paddingRight: unit(4),
            color: SEARCH_STATION_COLORS.text,
            fontFamily: regularFont,
            fontSize: unit(14),
          }}
          value={query}
        />
        <View
          style={{
            width: unit(40),
            height: '100%',
            alignItems: 'center',
            justifyContent: 'center',
            borderLeftWidth: 1,
            borderLeftColor: SEARCH_STATION_COLORS.border,
          }}
        >
          <Search size={unit(16)} color={SEARCH_STATION_COLORS.mutedText} />
        </View>
      </View>
      <Animated.View style={filterAnimatedStyle}>
        <Pressable
          ref={triggerRef}
          accessibilityRole="button"
          accessibilityLabel="Open station filters"
          onPress={measureAndOpen}
          style={{
            width: '100%',
            height: '100%',
            minWidth: 0,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: SEARCH_STATION_COLORS.border,
            borderRadius: unit(100),
          }}
        >
          <ListFilter size={unit(16)} color={SEARCH_STATION_COLORS.text} />
        </Pressable>
      </Animated.View>
    </View>
  );
}
