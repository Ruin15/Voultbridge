import type { BlurViewProps } from 'expo-blur';
import { ListFilter } from 'lucide-react-native';
import { Pressable } from 'react-native';
import GlassSurface from '../../GlassSurface';
import useFilterTriggerMeasurement from '../../../hooks/useFilterTriggerMeasurement';
import type { FilterDropdownTriggerBounds } from '../../FilterDropdown/types/filterDropdown.types';

type FilterBtnProps = {
  unit: (value: number) => number;
  blurTarget: NonNullable<BlurViewProps['blurTarget']>;
  onPress: (bounds: FilterDropdownTriggerBounds) => void;
};

export default function FilterBtn({ unit, blurTarget, onPress }: FilterBtnProps) {
  const { triggerRef, measureAndOpen } = useFilterTriggerMeasurement(onPress);

  return (
    <Pressable
      ref={triggerRef}
      accessibilityRole="button"
      accessibilityLabel="Filter charging stations"
      onPress={measureAndOpen}
      style={{ width: unit(50), height: unit(50) }}
    >
      <GlassSurface
        blurTarget={blurTarget}
        radius={unit(100)}
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
      >
        <ListFilter size={unit(20)} color="#323a3f" strokeWidth={1.7} />
      </GlassSurface>
    </Pressable>
  );
}