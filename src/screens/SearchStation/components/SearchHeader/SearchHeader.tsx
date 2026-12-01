import { FONT_FAMILIES } from '@/constants/fonts';
import { ArrowLeft, Headphones, ListFilter, Search } from 'lucide-react-native';
import { Pressable, Text, TextInput, View } from 'react-native';
import SelectVehicle from '../../../../components/dropDowns/vehicleDropdown/selectVehicle';
import {
  SEARCH_STATION_COLORS,
  SEARCH_STATION_LAYOUT,
} from '../../constants/searchStation.constants';
import type { SearchHeaderProps } from '../../types/searchStation.types';

export default function SearchHeader({
  query,
  fontsLoaded,
  unit,
  onQueryChange,
  onBack,
  onOpenFilters,
}: SearchHeaderProps) {
  const displayFont = fontsLoaded ? FONT_FAMILIES.primaryDisplay : undefined;
  const regularFont = fontsLoaded ? FONT_FAMILIES.secondaryRegular : undefined;
  const controlSize = unit(34);

  return (
    <View
      style={{
        paddingHorizontal: unit(SEARCH_STATION_LAYOUT.pageInset),
        paddingTop: unit(12),
        paddingBottom: unit(12),
        gap: unit(SEARCH_STATION_LAYOUT.sectionGap),
        borderBottomWidth: 1,
        borderBottomColor: SEARCH_STATION_COLORS.divider,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: unit(8) }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={unit(6)}
          onPress={onBack}
          style={{
            width: controlSize,
            height: controlSize,
            alignItems: 'flex-start',
            justifyContent: 'center',
          }}
        >
          <ArrowLeft size={unit(20)} color={SEARCH_STATION_COLORS.text} />
        </Pressable>
        <Text
          numberOfLines={1}
          style={{
            flex: 1,
            color: SEARCH_STATION_COLORS.text,
            fontFamily: displayFont,
            fontSize: unit(14),
            lineHeight: unit(20),
            letterSpacing: unit(1),
            textAlign: 'center',
            textTransform: 'uppercase',
          }}
        >
          Station Search
        </Text>
        <View
          accessible
          accessibilityLabel="Customer support"
          style={{
            width: controlSize,
            height: controlSize,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: SEARCH_STATION_COLORS.border,
            borderRadius: controlSize / 2,
          }}
        >
          <Headphones size={unit(16)} color={SEARCH_STATION_COLORS.accent} />
        </View>
      </View>

      <SelectVehicle
        fontsLoaded={fontsLoaded}
        gutter={unit(SEARCH_STATION_LAYOUT.pageInset * 2)}
        mapBlurTarget={undefined}
        unit={unit}
      />

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: unit(8) }}>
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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open station filters"
          onPress={onOpenFilters}
          style={{
            width: unit(SEARCH_STATION_LAYOUT.filterButtonSize),
            height: unit(SEARCH_STATION_LAYOUT.filterButtonSize),
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: SEARCH_STATION_COLORS.border,
            borderRadius: unit(100),
          }}
        >
          <ListFilter size={unit(16)} color={SEARCH_STATION_COLORS.text} />
        </Pressable>
      </View>
    </View>
  );
}
