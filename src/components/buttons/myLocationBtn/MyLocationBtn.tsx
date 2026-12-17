import type { BlurViewProps } from 'expo-blur';
import { Locate } from 'lucide-react-native';
import { Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import GlassSurface from '../../GlassSurface';
import {
  MY_LOCATION_COLORS,
  MY_LOCATION_LAYOUT,
} from './constants/myLocationBtn.constants';
import type { LocationCoordinates, UserLocationStatus } from './types/myLocationBtn.types';
import {
  STATION_PIN_COLORS,
  STATION_TAB_EDGE_INSET,
} from '../../../constants/station.constants';

type MyLocationBtnProps = {
  unit: (value: number) => number;
  blurTarget: NonNullable<BlurViewProps['blurTarget']>;
  status?: UserLocationStatus;
  onLocate?: (coords: LocationCoordinates) => void;
  locate?: (onLocated?: (coords: LocationCoordinates) => void) => Promise<void>;
  centered?: boolean;
  onZoomIn: () => void;
};

export default function MyLocationBtn({
  unit,
  blurTarget,
  status = 'idle',
  onLocate,
  locate,
  centered = false,
  onZoomIn,
}: MyLocationBtnProps) {
  const insets = useSafeAreaInsets();
  const bottomOffset =
    unit(MY_LOCATION_LAYOUT.bottomOffset) +
    Math.max(0, insets.bottom - unit(16));
  const size = unit(MY_LOCATION_LAYOUT.buttonSize);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        centered
          ? 'Zoom in at your location'
          : status === 'denied'
          ? 'Allow location access'
          : 'Center map on your location'
      }
      accessibilityState={{ disabled: status === 'locating' }}
      disabled={status === 'locating'}
      onPress={() => {
        if (centered) onZoomIn();
        else if (locate) void locate(onLocate);
      }}
      style={{
        right: unit(STATION_TAB_EDGE_INSET),
        bottom: bottomOffset,
        width: size,
        height: size,
        position: 'absolute',
      }}
    >
      <GlassSurface
        blurTarget={blurTarget}
        radius={unit(MY_LOCATION_LAYOUT.borderRadius)}
        borderColor={`rgba(50,58,63,${MY_LOCATION_LAYOUT.borderOpacity})`}
        overlayColor={centered ? STATION_PIN_COLORS.blue : undefined}
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
      >
        <Locate
          size={unit(MY_LOCATION_LAYOUT.iconSize)}
          color={
            centered
              ? MY_LOCATION_COLORS.centeredIcon
              : status === 'denied' || status === 'error'
              ? MY_LOCATION_COLORS.muted
              : MY_LOCATION_COLORS.normal
          }
        />
      </GlassSurface>
    </Pressable>
  );
}