import { BlurView } from 'expo-blur';
import { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated from 'react-native-reanimated';
import FilterDropdownSheet from './components/FilterDropdownSheet';
import styles from './constants/filterDropdown.styles';
import useFilterDropdownMotion from './hooks/useFilterDropdownMotion';
import useFilterDropdownViewport from './hooks/useFilterDropdownViewport';
import type { FilterDropdownProps } from './types/filterDropdown.types';

export default function FilterDropdown({
  visible,
  triggerBounds,
  fontsLoaded,
  unit,
  onClose,
  onApply,
  backgroundVariant = 'glass',
  blurTarget,
}: FilterDropdownProps) {
  const { height } = useWindowDimensions();
  const { viewport, viewportRef, measureViewport } =
    useFilterDropdownViewport(triggerBounds);
  const motion = useFilterDropdownMotion(
    visible,
    triggerBounds,
    viewport,
    onClose,
  );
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
    motion.requestClose();
  };

  return (
    <Modal
      animationType="none"
      onRequestClose={motion.requestClose}
      onShow={measureViewport}
      statusBarTranslucent
      transparent
      visible={motion.isMounted}
    >
      <View
        ref={viewportRef}
        onLayout={measureViewport}
        style={styles.overlay}
      >
        <Animated.View
          pointerEvents="none"
          style={[styles.backdrop, motion.backdropAnimatedStyle]}
        >
          <BlurView
            blurMethod="dimezisBlurViewSdk31Plus"
            blurTarget={blurTarget}
            intensity={40}
            tint="dark"
            style={StyleSheet.absoluteFill}
          />
          <View style={[StyleSheet.absoluteFill, styles.backdropTint]} />
        </Animated.View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close filters"
          onPress={motion.requestClose}
          style={StyleSheet.absoluteFill}
        />
        <Animated.View
          pointerEvents={motion.isClosing ? 'none' : 'auto'}
          style={[
            styles.sheet,
            backgroundVariant === 'solid' && styles.solidSheet,
            { maxHeight: Math.min(unit(615), viewport?.height ?? height) },
            motion.sheetAnimatedStyle,
          ]}
        >
          <FilterDropdownSheet
            backgroundVariant={backgroundVariant}
            fontsLoaded={fontsLoaded}
            unit={unit}
            selectedConnectors={selectedConnectors}
            selectedAmenities={selectedAmenities}
            openedOnly={openedOnly}
            availableOnly={availableOnly}
            onToggleConnector={(id) => toggleOption(id, setSelectedConnectors)}
            onToggleAmenity={(id) => toggleOption(id, setSelectedAmenities)}
            onOpenedOnlyChange={setOpenedOnly}
            onAvailableOnlyChange={setAvailableOnly}
            onClear={clearAll}
            onApply={applyFilters}
          />
        </Animated.View>
      </View>
    </Modal>
  );
}
