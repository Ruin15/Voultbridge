import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { View } from 'react-native';
import type {
  FilterDropdownTriggerBounds,
  FilterDropdownViewportBounds,
} from '../types/filterDropdown.types';

export default function useFilterDropdownViewport(
  triggerBounds: FilterDropdownTriggerBounds | null,
) {
  const [measurement, setMeasurement] = useState<{
    triggerBounds: FilterDropdownTriggerBounds | null;
    viewport: FilterDropdownViewportBounds;
  } | null>(null);
  const viewportRef = useRef<ComponentRef<typeof View>>(null);

  const measureViewport = useCallback(() => {
    const view = viewportRef.current;
    if (!view) {
      throw new Error('FilterDropdown modal viewport is unavailable.');
    }

    view.measureInWindow((x, y, width, height) => {
      if (width <= 0 || height <= 0) {
        throw new Error('FilterDropdown modal viewport has invalid bounds.');
      }

      setMeasurement({
        triggerBounds,
        viewport: { x, y, width, height },
      });
    });
  }, [triggerBounds]);

  return {
    viewport:
      measurement?.triggerBounds === triggerBounds ? measurement.viewport : null,
    viewportRef,
    measureViewport,
  };
}
