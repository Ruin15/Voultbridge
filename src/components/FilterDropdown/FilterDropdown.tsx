import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AMENITY_OPTIONS, CONNECTOR_OPTIONS } from './constants/filterDropdown.constants';
import FilterActions from './components/FilterActions';
import FilterSection from './components/FilterSection';
import FilterSettings from './components/FilterSettings';
import type { FilterDropdownProps } from './types/filterDropdown.types';

export default function FilterDropdown({
  visible,
  fontsLoaded,
  unit,
  onClose,
  onApply,
}: FilterDropdownProps) {
  const { height } = useWindowDimensions();
  const [selectedConnectors, setSelectedConnectors] = useState<string[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [openedOnly, setOpenedOnly] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);

  const toggleOption = (
    optionId: string,
    setSelectedOptions: (update: (current: string[]) => string[]) => void,
  ) => {
    setSelectedOptions((current) =>
      current.includes(optionId)
        ? current.filter((value) => value !== optionId)
        : [...current, optionId],
    );
  };

  const clearAll = () => {
    setSelectedConnectors([]);
    setSelectedAmenities([]);
    setOpenedOnly(false);
    setAvailableOnly(false);
  };

  const applyFilters = () => {
    onApply?.({
      selectedConnectors: [...selectedConnectors],
      selectedAmenities: [...selectedAmenities],
      openedOnly,
      availableOnly,
    });
    onClose();
  };

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close filters"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <View
          style={[
            styles.sheet,
            { maxHeight: Math.min(unit(615), height) },
          ]}
        >
          <View style={styles.handleArea}>
            <View style={styles.handle} />
          </View>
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
              onToggle={(optionId) => toggleOption(optionId, setSelectedConnectors)}
              variant="connector"
              fontsLoaded={fontsLoaded}
              unit={unit}
            />
            <FilterSection
              title="Amenities"
              options={AMENITY_OPTIONS}
              selectedOptions={selectedAmenities}
              onToggle={(optionId) => toggleOption(optionId, setSelectedAmenities)}
              variant="amenity"
              fontsLoaded={fontsLoaded}
              unit={unit}
            />
            <FilterSettings
              openedOnly={openedOnly}
              availableOnly={availableOnly}
              onOpenedOnlyChange={setOpenedOnly}
              onAvailableOnlyChange={setAvailableOnly}
              fontsLoaded={fontsLoaded}
              unit={unit}
            />
          </ScrollView>
          <FilterActions
            fontsLoaded={fontsLoaded}
            unit={unit}
            onClear={clearAll}
            onApply={applyFilters}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.28)',
  },
  sheet: {
    overflow: 'hidden',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderTopWidth: 1,
    borderTopColor: '#ffffff',
    backgroundColor: 'rgba(255,255,255,0.72)',
  },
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
