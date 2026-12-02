import { BlurView } from 'expo-blur';
import { useCallback } from 'react';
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
import useFilterDropdownValues from './hooks/useFilterDropdownValues';
import useFilterDropdownMotion from './hooks/useFilterDropdownMotion';
import useFilterDropdownViewport from './hooks/useFilterDropdownViewport';
import type { FilterDropdownProps } from './types/filterDropdown.types';

export default function FilterDropdown({
  visible,
  triggerBounds,
  fontsLoaded,
  unit,
  onClose,
  appliedValues,
  onApply,
  backgroundVariant = 'glass',
  blurTarget,
}: FilterDropdownProps) {
  const { height } = useWindowDimensions();
  const { viewport, viewportRef, measureViewport } =
    useFilterDropdownViewport(triggerBounds);
  const filterValues = useFilterDropdownValues(
    visible,
    appliedValues,
    onApply,
  );
  const { discardChanges } = filterValues;
  const handleClose = useCallback(() => {
    discardChanges();
    onClose();
  }, [discardChanges, onClose]);
  const motion = useFilterDropdownMotion(
    visible,
    triggerBounds,
    viewport,
    handleClose,
  );

  const applyFilters = () => {
    filterValues.applyChanges();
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
          onLayout={(event) =>
            motion.setSheetHeight(event.nativeEvent.layout.height)
          }
        >
          <FilterDropdownSheet
            backgroundVariant={backgroundVariant}
            fontsLoaded={fontsLoaded}
            unit={unit}
            selectedConnectors={filterValues.draftValues.selectedConnectors}
            selectedAmenities={filterValues.draftValues.selectedAmenities}
            openedOnly={filterValues.draftValues.openedOnly}
            availableOnly={filterValues.draftValues.availableOnly}
            onToggleConnector={(id) =>
              filterValues.toggleOption(id, 'selectedConnectors')
            }
            onToggleAmenity={(id) =>
              filterValues.toggleOption(id, 'selectedAmenities')
            }
            onOpenedOnlyChange={filterValues.setOpenedOnly}
            onAvailableOnlyChange={filterValues.setAvailableOnly}
            onClear={filterValues.clearAll}
            onApply={applyFilters}
            dragGesture={motion.dragGesture}
          />
        </Animated.View>
      </View>
    </Modal>
  );
}
