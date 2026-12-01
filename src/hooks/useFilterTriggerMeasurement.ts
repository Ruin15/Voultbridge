import { useCallback, useRef, type ComponentRef } from 'react';
import { View } from 'react-native';
import type { FilterDropdownTriggerBounds } from '../components/FilterDropdown/types/filterDropdown.types';

export default function useFilterTriggerMeasurement(
  onMeasure: (bounds: FilterDropdownTriggerBounds) => void,
) {
  const triggerRef = useRef<ComponentRef<typeof View>>(null);

  const measureAndOpen = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) {
      throw new Error('Filter trigger is unavailable for measurement.');
    }

    trigger.measureInWindow((x, y, width, height) => {
      if (width <= 0 || height <= 0) {
        throw new Error('Filter trigger has invalid measured bounds.');
      }

      onMeasure({ x, y, width, height });
    });
  }, [onMeasure]);

  return { triggerRef, measureAndOpen };
}
