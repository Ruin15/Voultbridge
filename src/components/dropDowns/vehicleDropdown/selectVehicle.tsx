import { BlurView, type BlurViewProps } from 'expo-blur';
import { CarFront, ChevronDown } from 'lucide-react-native';
import type { ComponentRef } from 'react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { PressGlow } from '@/components/ui/PressGlow';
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
  const triggerRef = useRef<ComponentRef<typeof View>>(null);
  const [triggerRect, setTriggerRect] = useState({ x: 0, width: 0, height: 0 });
  const [rowHeight, setRowHeight] = useState(0);
  const [selectedVehicleId, setSelectedVehicleId] = useState('tesla-model-3');
  const [activatingId, setActivatingId] = useState<string | null>(null);
  const { isOpen, isMounted, open, close, toggle, progress } =
    useVehicleMenuMotion();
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
    <View
      ref={triggerRef}
      style={{ position: 'relative', flex: 1, minWidth: 0, zIndex: 20 }}
    >
      <PressGlow
        accessibilityRole="button"
        accessibilityLabel="Select vehicle"
        onPress={() => {
          if (activatingId !== null) return;

          if (isOpen) {
            toggle();
            return;
          }

          triggerRef.current?.measureInWindow((x, _y, width, height) => {
            setTriggerRect({ x, width, height });
            open();
          });
        }}
        className="border border-[rgba(50,58,63,0.08)] bg-[rgba(255,255,255,0.3)]"
        style={{
          flex: 1,
          minWidth: 0,
          flexDirection: 'row',
          alignItems: 'center',
          height: unit(50),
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
            height: unit(50),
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
            className={`flex-1 font-semibold text-[#323a3f] ${fontsLoaded ? 'font-[Poppins_600SemiBold]' : ''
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
        <VehicleContent
          unit={unit}
          vehicles={orderedVehicles}
          selectedVehicleId={selectedVehicleId}
          fontsLoaded={fontsLoaded}
          panelWidth={panelWidth}
          panelLeft={panelLeft}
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
    </View>
  );
}