import { Marker } from 'react-native-maps';
import { useIsFocused } from 'expo-router';
import type { StationCoordinate } from '../../types/station';
import {
  USER_LOCATION_CONE_IMAGE,
  USER_LOCATION_PULSE_FRAMES,
} from './constants/userLocationFrames';
import useDeviceHeading from './hooks/useDeviceHeading';
import useLocationPulse from './hooks/useLocationPulse';

type UserLocationMapMarkerProps = {
  coordinate: StationCoordinate;
};

export default function UserLocationMapMarker({
  coordinate,
}: UserLocationMapMarkerProps) {
  const { frame } = useLocationPulse();
  const isFocused = useIsFocused();
  const heading = useDeviceHeading(isFocused);

  return (
    <>
      {heading !== null ? (
        <Marker
          coordinate={coordinate}
          image={USER_LOCATION_CONE_IMAGE}
          rotation={heading}
          flat
          tracksViewChanges={false}
          anchor={{ x: 0.5, y: 0.5 }}
          zIndex={4}
        />
      ) : null}
      <Marker
        coordinate={coordinate}
        image={USER_LOCATION_PULSE_FRAMES[frame]}
        tracksViewChanges={false}
        anchor={{ x: 0.5, y: 0.5 }}
        zIndex={5}
      />
    </>
  );
}