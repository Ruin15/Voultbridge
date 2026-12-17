import { useWindowDimensions, View } from 'react-native';
import useVehicleMenuMetrics from './hooks/useVehicleMenuMetrics';
import useVehicleMenuMotion from './hooks/useVehicleMenuMotion';
import useTriggerMeasurement from './hooks/useTriggerMeasurement';
import useTriggerPress from './hooks/useTriggerPress';
import useVehicleSelection from './hooks/useVehicleSelection';
import { VEHICLES } from './constants/vehicles.constants';
import {
  VEHICLE_MENU_WRAPPER_Z_INDEX,
  VEHICLE_PANEL_GAP_UNITS,
  VEHICLE_TRIGGER_HEIGHT_UNITS,
} from './constants/vehicleMenu.constants';
import MenuBackdrop from './components/MenuBackdrop';
import VehicleTrigger from './components/VehicleTrigger';
import VehicleContent from './VehicleContent';
import type { SelectVehicleProps } from './types/selectVehicle.types';
import { useEffect } from 'react';
export default function SelectVehicle({
  unit,
  mapBlurTarget,
  fontsLoaded,
  gutter,
  onVehicleChange,
}: SelectVehicleProps) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const {
    triggerRef,
    triggerRect,
    hasTriggerMeasurement,
    wrapperLayout,
    rowHeight,
    measureTrigger,
    handleWrapperLayout,
    handleFirstRowLayout,
  } = useTriggerMeasurement();
  const selection = useVehicleSelection(VEHICLES);
    const { effectiveVehicle } = selection;
  useEffect(() => {
    onVehicleChange?.(effectiveVehicle ?? null);
  }, [onVehicleChange, effectiveVehicle]);
  const { isOpen, isMounted, open, close, progress } =
    useVehicleMenuMotion(selection.handleMenuExitComplete);
  const triggerPress = useTriggerPress({
    isOpen,
    open,
    close,
    measureTrigger,
    isMeasured: hasTriggerMeasurement,
  });
  const {
    panelWidth,
    panelLeft,
    panelHeight,
    canScroll,
    isReady,
  } = useVehicleMenuMetrics({
    vehicleCount: VEHICLES.length,
    triggerX: triggerRect.x,
    rowHeight,
    gutter,
  });

  return (
    <>
      <View
        ref={triggerRef}
        onLayout={handleWrapperLayout}
        pointerEvents="box-none"
        style={{
          position: 'relative',
          flex: 1,
          minWidth: 0,
          zIndex: VEHICLE_MENU_WRAPPER_Z_INDEX,
          ...(isMounted && isReady
            ? {
                height:
                  unit(
                    VEHICLE_TRIGGER_HEIGHT_UNITS + VEHICLE_PANEL_GAP_UNITS
                  ) + panelHeight,
              }
            : {}),
        }}
      >
        <VehicleTrigger
          unit={unit}
          mapBlurTarget={mapBlurTarget}
          fontsLoaded={fontsLoaded}
          vehicleName={selection.selectedVehicle.name}
          progress={progress}
          onPressIn={triggerPress.handleTriggerPressIn}
          onPressOut={triggerPress.handleTriggerPressOut}
          onPress={triggerPress.handleTriggerPress}
        />
        {isMounted ? (
          <MenuBackdrop
            isOpen={isOpen}
            onClose={close}
            triggerRect={triggerRect}
            windowWidth={windowWidth}
            windowHeight={windowHeight}
          />
        ) : null}
      </View>
      {isMounted && wrapperLayout !== null ? (
        <VehicleContent
          unit={unit}
          vehicles={selection.orderedVehicles}
          selectedVehicleId={
            selection.pendingVehicleId ?? selection.selectedVehicleId
          }
          fontsLoaded={fontsLoaded}
          panelWidth={panelWidth}
          panelLeft={panelLeft}
          panelPositionLeft={wrapperLayout.x + panelLeft}
          panelPositionTop={
            wrapperLayout.y +
            unit(VEHICLE_TRIGGER_HEIGHT_UNITS + VEHICLE_PANEL_GAP_UNITS)
          }
          panelHeight={panelHeight}
          rowHeight={rowHeight}
          canScroll={canScroll}
          isReady={isReady}
          progress={progress}
          isOpen={isOpen}
          triggerWidth={triggerRect.width}
          triggerHeight={triggerRect.height}
          activatingId={selection.activatingId}
          activationGeneration={selection.activationGeneration}
          onFirstRowLayout={handleFirstRowLayout}
          onSelect={selection.handleSelect}
          onCheckFinish={selection.handleCheckFinish}
          onAddVehicle={close}
        />
      ) : null}
    </>
  );
}
