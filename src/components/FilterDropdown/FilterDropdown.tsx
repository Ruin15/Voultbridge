import { BlurView } from 'expo-blur';
import { memo, useCallback } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import {
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import FilterDropdownSheet from './components/FilterDropdownSheet';
import styles from './constants/filterDropdown.styles';
import useFilterDropdownValues from './hooks/useFilterDropdownValues';
import useFilterDropdownMotion from './hooks/useFilterDropdownMotion';
import useFilterDropdownViewport from './hooks/useFilterDropdownViewport';
import type { FilterDropdownProps } from './types/filterDropdown.types';

function FilterDropdown({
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
  const {
    applyChanges,
    clearAndApply,
    draftValues,
    setAvailableOnly,
    setOpenedOnly,
    toggleOption,
  } = filterValues;
  const motion = useFilterDropdownMotion(
    visible,
    triggerBounds,
    viewport,
    onClose,
  );
  const { requestClose } = motion;

  const toggleConnector = useCallback((id: string) => {
    toggleOption(id, 'selectedConnectors');
  }, [toggleOption]);
  const toggleAmenity = useCallback((id: string) => {
    toggleOption(id, 'selectedAmenities');
  }, [toggleOption]);
    const applyFilters = useCallback(() => {
    console.log('TEMP apply pressed'); // TEMP
    applyChanges();
    requestClose();
  }, [applyChanges, requestClose]);
    const clearFilters = useCallback(() => {
    clearAndApply();
    requestClose();
  }, [clearAndApply, requestClose]);

  return (
    <Modal
      animationType="none"
      onRequestClose={requestClose}
      onShow={measureViewport}
      statusBarTranslucent
      transparent
      visible={motion.isMounted}
    >
      <GestureHandlerRootView style={styles.gestureRoot}>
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
            onPress={requestClose}
            style={StyleSheet.absoluteFill}
          />
          <GestureDetector gesture={motion.dragGesture}>
            <Animated.View
              animatedProps={motion.sheetAnimatedProps}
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
                selectedConnectors={draftValues.selectedConnectors}
                selectedAmenities={draftValues.selectedAmenities}
                openedOnly={draftValues.openedOnly}
                availableOnly={draftValues.availableOnly}
                onToggleConnector={toggleConnector}
                onToggleAmenity={toggleAmenity}
                onOpenedOnlyChange={setOpenedOnly}
                onAvailableOnlyChange={setAvailableOnly}
                onClear={clearFilters}
                onApply={applyFilters}
                scrollGesture={motion.scrollGesture}
                scrollY={motion.scrollY}
              />
            </Animated.View>
          </GestureDetector>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}

export default memo(FilterDropdown);
