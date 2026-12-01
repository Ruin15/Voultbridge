import { ListFilter } from "lucide-react-native";
import { Pressable } from "react-native";
import useFilterTriggerMeasurement from '../../../hooks/useFilterTriggerMeasurement';
import type { FilterDropdownTriggerBounds } from '../../FilterDropdown/types/filterDropdown.types';


type FilterBtnProps = {
    unit: (value: number) => number;
    onPress: (bounds: FilterDropdownTriggerBounds) => void;
};

export default function FilterBtn({ unit, onPress }: FilterBtnProps) {
    const { triggerRef, measureAndOpen } = useFilterTriggerMeasurement(onPress);

    return (
        <Pressable
            ref={triggerRef}
            accessibilityRole="button"
            accessibilityLabel="Filter charging stations"
            onPress={measureAndOpen}
            style={{
                width: unit(50),
                height: unit(50),
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: unit(100),
                borderWidth: 1,
                borderColor: 'rgba(50,58,63,0.12)',
                backgroundColor: 'rgba(255,255,255,0.25)',
            }}
        >
            <ListFilter size={unit(20)} color="#323a3f" strokeWidth={1.7} />
        </Pressable>
    );
}
