import type { BlurViewProps } from 'expo-blur';
import type { SharedValue } from 'react-native-reanimated';

export type Vehicle = {
  id: string;
  name: string;
  plateNumber: string;
  connector: string;
};

export type VehicleRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type Point = Pick<VehicleRect, 'x' | 'y'>;

export type WindowMetrics = {
  width: number;
  height: number;
  fontScale: number;
  topInset: number;
  rightInset: number;
  bottomInset: number;
  leftInset: number;
};

export type SelectVehicleProps = {
  unit: (value: number) => number;
  mapBlurTarget: BlurViewProps['blurTarget'];
  fontsLoaded: boolean;
  gutter: number;
  onVehicleChange?: (vehicle: Vehicle | null) => void;
};

export type VehicleTriggerProps = {
  unit: SelectVehicleProps['unit'];
  mapBlurTarget: SelectVehicleProps['mapBlurTarget'];
  fontsLoaded: boolean;
  vehicleName: string;
  progress: SharedValue<number>;
  onPressIn: () => void;
  onPressOut: () => void;
  onPress: () => void;
};

export type MenuBackdropProps = {
  isOpen: boolean;
  onClose: () => void;
  triggerRect: VehicleRect;
  windowWidth: number;
  windowHeight: number;
};
