import { View } from 'react-native';
import {
  USER_DOT_SIZE,
  USER_RING_SIZE,
  USER_LOCATION_COLORS,
} from './constants/userLocationMarker.constants';
import useLocationPulse from './hooks/useLocationPulse';
import LocationPulse from './components/LocationPulse';
import { STATION_PIN_COLORS } from '../../constants/station.constants';

type UserLocationMarkerProps = {
  unit: (value: number) => number;
};

export default function UserLocationMarker({
  unit,
}: UserLocationMarkerProps) {
  const { progress, reducedMotion } = useLocationPulse();
  const dotSize = unit(USER_DOT_SIZE);
  const ringSize = unit(USER_RING_SIZE);
  return (
    <View
      pointerEvents="none"
      style={{
        width: ringSize,
        height: ringSize,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <LocationPulse
        size={ringSize}
        progress={progress}
        reducedMotion={reducedMotion}
      />
      <View
        style={{
          width: dotSize,
          height: dotSize,
          borderRadius: dotSize / 2,
          borderWidth: unit(2),
          borderColor: USER_LOCATION_COLORS.ring,
          backgroundColor: STATION_PIN_COLORS.blue,
        }}
      />
    </View>
  );
}
