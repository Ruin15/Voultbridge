import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  GestureDetector,
  type NativeGesture,
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedScrollHandler,
  type SharedValue,
} from 'react-native-reanimated';
import FilterActions from '../FilterActions';
import FilterSection from '../FilterSection';
import FilterSettings from '../FilterSettings';
import {
  AMENITY_OPTIONS,
  CONNECTOR_OPTIONS,
  FILTER_DROPDOWN_HANDLE_HEIGHT,
} from '../../constants/filterDropdown.constants';
import type { FilterDropdownBackgroundVariant } from '../../types/filterDropdown.types';

type FilterDropdownSheetProps = {
  backgroundVariant: FilterDropdownBackgroundVariant;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  selectedConnectors: string[];
  selectedAmenities: string[];
  openedOnly: boolean;
  availableOnly: boolean;
  onToggleConnector: (optionId: string) => void;
  onToggleAmenity: (optionId: string) => void;
  onOpenedOnlyChange: (value: boolean) => void;
  onAvailableOnlyChange: (value: boolean) => void;
  onClear: () => void;
  onApply: () => void;
  scrollGesture: NativeGesture;
  scrollY: SharedValue<number>;
};

function FilterDropdownSheet({
  backgroundVariant,
  fontsLoaded,
  unit,
  selectedConnectors,
  selectedAmenities,
  openedOnly,
  availableOnly,
  onToggleConnector,
  onToggleAmenity,
  onOpenedOnlyChange,
  onAvailableOnlyChange,
  onClear,
  onApply,
  scrollGesture,
  scrollY,
}: FilterDropdownSheetProps) {
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.set(event.contentOffset.y);
  });

  return (
    <>
      <View style={styles.handleArea}>
        <View style={styles.handle} />
      </View>
      <GestureDetector gesture={scrollGesture}>
        <Animated.ScrollView
          contentContainerStyle={{
            paddingHorizontal: unit(16),
            paddingBottom: unit(8),
          }}
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
        >
          <FilterSection
            title="Plug type"
            options={CONNECTOR_OPTIONS}
            selectedOptions={selectedConnectors}
            onToggle={onToggleConnector}
            variant="connector"
            fontsLoaded={fontsLoaded}
            unit={unit}
          />
          <FilterSection
            title="Amenities"
            options={AMENITY_OPTIONS}
            selectedOptions={selectedAmenities}
            onToggle={onToggleAmenity}
            variant="amenity"
            fontsLoaded={fontsLoaded}
            unit={unit}
          />
          <FilterSettings
            openedOnly={openedOnly}
            availableOnly={availableOnly}
            onOpenedOnlyChange={onOpenedOnlyChange}
            onAvailableOnlyChange={onAvailableOnlyChange}
            fontsLoaded={fontsLoaded}
            unit={unit}
          />
        </Animated.ScrollView>
      </GestureDetector>
      <FilterActions
        fontsLoaded={fontsLoaded}
        unit={unit}
        onClear={onClear}
        onApply={onApply}
        backgroundVariant={backgroundVariant}
      />
    </>
  );
}

const styles = StyleSheet.create({
  handleArea: {
    height: FILTER_DROPDOWN_HANDLE_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 4,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 100,
    backgroundColor: 'rgba(50,58,63,0.5)',
  },
});

export default memo(FilterDropdownSheet);
