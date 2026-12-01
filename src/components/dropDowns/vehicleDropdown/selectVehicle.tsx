import { FONT_CLASSES } from '@/constants/fonts';
import { BlurView, type BlurViewProps } from 'expo-blur';
import { CarFront, ChevronDown } from 'lucide-react-native';
import type { ComponentRef } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  Text,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { PressGlow } from '@/components/ui/PressGlow';
import {
  VEHICLE_MENU_WRAPPER_Z_INDEX,
  VEHICLE_PANEL_GAP_UNITS,
  VEHICLE_TRIGGER_HEIGHT_UNITS,
} from './constants/vehicleMenu.constants';
import useVehicleMenuMetrics from './hooks/useVehicleMenuMetrics';
import useVehicleMenuMotion from './hooks/useVehicleMenuMotion';
import { sortVehicles } from './helpers/sortVehicles';
import VehicleContent from './VehicleContent';

const vehicles = [
  { id: 'tesla-model-3', name: 'Tesla Model 3', plateNumber: 'MID 3211', connector: 'Type 2' },
  { id: 'tesla-model-y', name: 'Tesla Model Y', plateNumber: 'LWD 2670', connector: 'CCS2' },
  { id: 'kia-ev6', name: 'Kia EV6', plateNumber: 'RGE 1234', connector: 'CCS2' },
  { id: 'bmw-i4', name: 'BMW i4', plateNumber: 'EFDS193HA', connector: 'CCS2' },
  { id: 'bmw-a4', name: 'BMW a4', plateNumber: 'EFDS193HA', connector: 'CCS2' },
  { id: 'bmw-64', name: 'BMW 64', plateNumber: 'EFDS193HA', connector: 'CCS2' },
  { id: 'bmw-k4', name: 'BMW k4', plateNumber: 'EFDS193HA', connector: 'CCS2' },
];

type SelectVehicleProps = {
  unit: (value: number) => number;
  mapBlurTarget: BlurViewProps['blurTarget'];
  fontsLoaded: boolean;
  gutter: number;
};



export default function SelectVehicle({
  unit,
  mapBlurTarget,
  fontsLoaded,
  gutter,
}: SelectVehicleProps) {
  const {
    width: windowWidth,
    height: windowHeight,
    fontScale,
  } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const triggerRef = useRef<ComponentRef<typeof View>>(null);
  const [triggerRect, setTriggerRect] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });
  const triggerRectCacheRef = useRef<typeof triggerRect | null>(null);
  const windowMetricsRef = useRef({
    width: windowWidth,
    height: windowHeight,
    fontScale,
    topInset: insets.top,
    rightInset: insets.right,
    bottomInset: insets.bottom,
    leftInset: insets.left,
  });
  const [wrapperLayout, setWrapperLayout] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [rowHeight, setRowHeight] = useState(0);
  const [selectedVehicleId, setSelectedVehicleId] = useState('tesla-model-3');
  const [activatingId, setActivatingId] = useState<string | null>(null);
  const { isOpen, isMounted, open, close, progress } =
    useVehicleMenuMotion();
  const openingRef = useRef(false);
  const pressInHandledRef = useRef(false);
  const pressInResetFrameRef = useRef<number | null>(null);
  const {
    panelWidth,
    panelLeft,
    panelHeight,
    canScroll,
    isReady,
  } = useVehicleMenuMetrics({
    vehicleCount: vehicles.length,
    triggerX: triggerRect.x,
    rowHeight,
    gutter,
  });
  const handleFirstRowLayout = useCallback((event: LayoutChangeEvent) => {
    const measuredHeight = event.nativeEvent.layout.height;
    if (measuredHeight > 0) setRowHeight((current) => current || measuredHeight);
  }, []);
  const measureTrigger = useCallback((onMeasured?: () => void) => {
    const trigger = triggerRef.current;
    if (!trigger) return false;

    trigger.measureInWindow((x, y, width, height) => {
      const measuredRect = { x, y, width, height };
      triggerRectCacheRef.current = measuredRect;
      setTriggerRect((current) =>
        current.x === x &&
        current.y === y &&
        current.width === width &&
        current.height === height
          ? current
          : measuredRect
      );
      onMeasured?.();
    });

    return true;
  }, []);
  const handleWrapperLayout = useCallback((event: LayoutChangeEvent) => {
    const { x, y } = event.nativeEvent.layout;
    setWrapperLayout((current) =>
      current?.x === x && current.y === y ? current : { x, y }
    );
    measureTrigger();
  }, [measureTrigger]);

  useEffect(() => {
    const previous = windowMetricsRef.current;
    if (
      previous.width === windowWidth &&
      previous.height === windowHeight &&
      previous.fontScale === fontScale &&
      previous.topInset === insets.top &&
      previous.rightInset === insets.right &&
      previous.bottomInset === insets.bottom &&
      previous.leftInset === insets.left
    ) {
      return;
    }

    windowMetricsRef.current = {
      width: windowWidth,
      height: windowHeight,
      fontScale,
      topInset: insets.top,
      rightInset: insets.right,
      bottomInset: insets.bottom,
      leftInset: insets.left,
    };
    measureTrigger();
  }, [
    fontScale,
    insets.bottom,
    insets.left,
    insets.right,
    insets.top,
    measureTrigger,
    windowHeight,
    windowWidth,
  ]);

  const selectedVehicle =
    vehicles.find((vehicle) => vehicle.id === selectedVehicleId) ?? vehicles[0];
  const orderedVehicles = useMemo(
    () => sortVehicles(vehicles, selectedVehicleId),
    [selectedVehicleId]
  );
  const handleSelect = useCallback(
    (vehicleId: string) => {
      if (activatingId !== null) return;

      if (vehicleId === selectedVehicleId) {
        close();
        return;
      }

      setActivatingId(vehicleId);
      setSelectedVehicleId(vehicleId);
    },
    [activatingId, close, selectedVehicleId]
  );
  const handleCheckFinish = useCallback(() => {
    setActivatingId(null);
    close();
  }, [close]);
  const handleTriggerActivation = useCallback(() => {
    if (activatingId !== null) return;

    if (isOpen) {
      close();
      return;
    }

    if (openingRef.current) return;

    if (triggerRectCacheRef.current !== null) {
      open();
      return;
    }

    openingRef.current = true;
    const measurementStarted = measureTrigger(() => {
      openingRef.current = false;
      open();
    });
    if (!measurementStarted) openingRef.current = false;
  }, [activatingId, close, isOpen, measureTrigger, open]);
  const handleTriggerPressIn = useCallback(() => {
    if (pressInResetFrameRef.current !== null) {
      cancelAnimationFrame(pressInResetFrameRef.current);
      pressInResetFrameRef.current = null;
    }
    pressInHandledRef.current = true;
    handleTriggerActivation();
  }, [handleTriggerActivation]);
  const handleTriggerPress = useCallback(() => {
    if (pressInHandledRef.current) {
      pressInHandledRef.current = false;
      if (pressInResetFrameRef.current !== null) {
        cancelAnimationFrame(pressInResetFrameRef.current);
        pressInResetFrameRef.current = null;
      }
      return;
    }

    handleTriggerActivation();
  }, [handleTriggerActivation]);
  const handleTriggerPressOut = useCallback(() => {
    pressInResetFrameRef.current = requestAnimationFrame(() => {
      pressInHandledRef.current = false;
      pressInResetFrameRef.current = null;
    });
  }, []);
  const chevronStyle = useAnimatedStyle(() => ({
    transform: [
      {
        rotate: `${interpolate(
          progress.get(),
          [0, 1],
          [0, 180],
          Extrapolation.CLAMP
        )}deg`,
      },
    ],
  }));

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
        <PressGlow
          accessibilityRole="button"
          accessibilityLabel="Select vehicle"
          onPressIn={handleTriggerPressIn}
          onPressOut={handleTriggerPressOut}
          onPress={handleTriggerPress}
          className="border border-[rgba(50,58,63,0.08)] bg-[rgba(255,255,255,0.3)]"
          style={{
            minWidth: 0,
            flexDirection: 'row',
            alignItems: 'center',
            height: unit(VEHICLE_TRIGGER_HEIGHT_UNITS),
            borderRadius: unit(100),
            overflow: 'hidden',
          }}
        >
          <BlurView
            blurTarget={mapBlurTarget}
            intensity={30}
            tint="light"
            blurMethod="dimezisBlurViewSdk31Plus"
            style={{
              flex: 1,
              minWidth: 0,
              flexDirection: 'row',
              alignItems: 'center',
              height: unit(VEHICLE_TRIGGER_HEIGHT_UNITS),
              paddingHorizontal: unit(12),
              gap: unit(8),
              borderRadius: unit(100),
              borderWidth: 1,
              borderColor: 'rgba(50,58,63,0.08)',
              backgroundColor: 'rgba(255,255,255,0.3)',
            }}
          >
            <CarFront size={unit(20)} color="#323a3f" />
            <Text
              numberOfLines={1}
              style={{ fontSize: unit(14), lineHeight: unit(20) }}
              className={`flex-1 text-[#323a3f] ${fontsLoaded ? FONT_CLASSES.secondarySemibold : ''
                }`}
            >
              {selectedVehicle.name}
            </Text>
            <Animated.View style={chevronStyle}>
              <ChevronDown size={unit(20)} color="#323a3f" />
            </Animated.View>
          </BlurView>
        </PressGlow>
        {isMounted ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close vehicle menu"
            onPress={() => {
              if (activatingId !== null || !isOpen) return;
              close();
            }}
            pointerEvents={
              isOpen && activatingId === null ? 'auto' : 'none'
            }
            style={{
              position: 'absolute',
              left: -triggerRect.x,
              top: -triggerRect.y,
              width: windowWidth,
              height: windowHeight,
              backgroundColor: 'transparent',
            }}
          />
        ) : null}
      </View>
      {isMounted && wrapperLayout !== null ? (
        <VehicleContent
          unit={unit}
          vehicles={orderedVehicles}
          selectedVehicleId={selectedVehicleId}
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
          activatingId={activatingId}
          onFirstRowLayout={handleFirstRowLayout}
          onSelect={handleSelect}
          onCheckFinish={handleCheckFinish}
          onAddVehicle={close}
        />
      ) : null}
    </>
  );
}