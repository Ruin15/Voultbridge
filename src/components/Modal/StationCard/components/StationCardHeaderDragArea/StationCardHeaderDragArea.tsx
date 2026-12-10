import { View } from 'react-native';
import {
  GestureDetector,
  type PanGesture,
} from 'react-native-gesture-handler';
import type { SharedValue } from 'react-native-reanimated';
import ChargersDropdown from '../../ChargersDropdown';
import StationCardHeader, {
  type StationCardHeaderProps,
} from '../StationCardHeader/StationCardHeader';

type Props = {
  gesture: PanGesture;
  header: Omit<StationCardHeaderProps, 'fontsLoaded' | 'unit'>;
  unit: (value: number) => number;
  fontsLoaded: boolean;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  progress: SharedValue<number>;
  disabled: boolean;
};

export default function StationCardHeaderDragArea({
  gesture,
  header,
  unit,
  fontsLoaded,
  expanded,
  onExpandedChange,
  progress,
  disabled,
}: Props) {
  return (
    <GestureDetector gesture={gesture}>
      <View>
        <StationCardHeader
          {...header}
          fontsLoaded={fontsLoaded}
          unit={unit}
        />
        <View
          style={{
            height: 1,
            marginTop: unit(8),
            backgroundColor: 'rgba(50,58,63,0.12)',
          }}
        />
        <ChargersDropdown
          expanded={expanded}
          onExpandedChange={onExpandedChange}
          unit={unit}
          fontsLoaded={fontsLoaded}
          progress={progress}
          disabled={disabled}
        />
      </View>
    </GestureDetector>
  );
}
