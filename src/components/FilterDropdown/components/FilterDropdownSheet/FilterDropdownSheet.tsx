import { ScrollView, StyleSheet, View } from 'react-native';
import { GestureDetector, type PanGesture } from 'react-native-gesture-handler';
import FilterActions from '../FilterActions';
import FilterSection from '../FilterSection';
import FilterSettings from '../FilterSettings';
import { AMENITY_OPTIONS, CONNECTOR_OPTIONS } from '../../constants/filterDropdown.constants';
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
  dragGesture: PanGesture;
};

export default function FilterDropdownSheet({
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
  dragGesture,
}: FilterDropdownSheetProps) {
  return (
    <>
      <GestureDetector gesture={dragGesture}>
        {/* // the handleArea should be the thing that should be "pan gesture" and drag down to close the sheet. */}
        <View style={styles.handleArea}>
          <View style={styles.handle} />
        </View>
      </GestureDetector>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: unit(16),
          paddingBottom: unit(8),
        }}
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
      </ScrollView>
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
    height: 32,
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
