import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import {
  MAX_SLOTS,
  MIN_SLOTS,
  SCROLL_THRESHOLD_VEHICLE_COUNT,
} from '../constants/vehicleMenu.constants';

type VehicleMenuMetricsParams = {
  vehicleCount: number;
  triggerX: number;
  rowHeight: number;
  gutter: number;
};

export default function useVehicleMenuMetrics({
  vehicleCount,
  triggerX,
  rowHeight,
  gutter,
}: VehicleMenuMetricsParams) {
  const { width: windowWidth } = useWindowDimensions();

  // 1 vehicle -> 3 slots; 4 vehicles -> 5 slots; 8 vehicles -> 5 slots and canScroll true.
  return useMemo(() => {
    const isReady = rowHeight > 0;
    const visibleSlots = Math.min(
      Math.max(vehicleCount + 1, MIN_SLOTS),
      MAX_SLOTS
    );

    return {
      isReady,
      visibleSlots,
      panelHeight: isReady ? visibleSlots * rowHeight : 0,
      panelWidth: windowWidth - 2 * gutter,
      panelLeft: gutter - triggerX,
      canScroll: vehicleCount > SCROLL_THRESHOLD_VEHICLE_COUNT,
    };
  }, [gutter, rowHeight, triggerX, vehicleCount, windowWidth]);
}
