import { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';
import type { ComponentRef } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type {
  Point,
  VehicleRect,
  WindowMetrics,
} from '../types/selectVehicle.types';

export default function useTriggerMeasurement() {
  const { width, height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const triggerRef = useRef<ComponentRef<typeof View>>(null);
  const [triggerRect, setTriggerRect] = useState<VehicleRect>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });
  const triggerRectCacheRef = useRef<VehicleRect | null>(null);
  const windowMetricsRef = useRef<WindowMetrics>({
    width,
    height,
    fontScale,
    topInset: insets.top,
    rightInset: insets.right,
    bottomInset: insets.bottom,
    leftInset: insets.left,
  });
  const [wrapperLayout, setWrapperLayout] = useState<Point | null>(null);
  const [rowHeight, setRowHeight] = useState(0);

  const measureTrigger = useCallback((onMeasured?: () => void) => {
    const trigger = triggerRef.current;
    if (!trigger) return false;

    trigger.measureInWindow((x, y, measuredWidth, measuredHeight) => {
      const measuredRect = {
        x,
        y,
        width: measuredWidth,
        height: measuredHeight,
      };
      triggerRectCacheRef.current = measuredRect;
      setTriggerRect((current) =>
        current.x === x &&
        current.y === y &&
        current.width === measuredWidth &&
        current.height === measuredHeight
          ? current
          : measuredRect
      );
      onMeasured?.();
    });

    return true;
  }, []);
  const hasTriggerMeasurement = useCallback(
    () => triggerRectCacheRef.current !== null,
    []
  );

  const handleWrapperLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { x, y } = event.nativeEvent.layout;
      setWrapperLayout((current) =>
        current?.x === x && current.y === y ? current : { x, y }
      );
      measureTrigger();
    },
    [measureTrigger]
  );

  const handleFirstRowLayout = useCallback((event: LayoutChangeEvent) => {
    const measuredHeight = event.nativeEvent.layout.height;
    if (measuredHeight > 0) setRowHeight((current) => current || measuredHeight);
  }, []);

  useEffect(() => {
    const previous = windowMetricsRef.current;
    if (
      previous.width === width &&
      previous.height === height &&
      previous.fontScale === fontScale &&
      previous.topInset === insets.top &&
      previous.rightInset === insets.right &&
      previous.bottomInset === insets.bottom &&
      previous.leftInset === insets.left
    ) {
      return;
    }

    windowMetricsRef.current = {
      width,
      height,
      fontScale,
      topInset: insets.top,
      rightInset: insets.right,
      bottomInset: insets.bottom,
      leftInset: insets.left,
    };
    measureTrigger();
  }, [
    fontScale,
    height,
    insets.bottom,
    insets.left,
    insets.right,
    insets.top,
    measureTrigger,
    width,
  ]);

  return {
    triggerRef,
    triggerRect,
    triggerRectCacheRef,
    hasTriggerMeasurement,
    wrapperLayout,
    rowHeight,
    measureTrigger,
    handleWrapperLayout,
    handleFirstRowLayout,
  };
}
