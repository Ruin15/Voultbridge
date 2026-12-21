import { FONT_FAMILIES } from '@/constants/fonts';
import { useFontsContext } from '@/context/FontsContext';
import { MapPin } from 'lucide-react-native';
import { Pressable, Text, useWindowDimensions } from 'react-native';
import {
  STATION_PIN_COLORS,
  STATION_PIN_HEADER_CLEARANCE,
} from '../../../constants/station.constants';
import type { Station } from '../../../types/station';
import {
  getAvailabilityTone,
  getPinAccessibilityLabel,
  getPinLabel,
} from '../../../utils/station';
import { STATION_CAROUSEL_ACTIVE_PIN_SCALE } from '../../Station/shared/constants/stationCarousel.constants';

type StationIndicatorBtnProps = {
  station: Station;
  selected: boolean;
  unit: (value: number) => number;
  onPress: () => void;
  mapMarker?: boolean;
  variant?: 'status' | 'location';
};

export default function StationIndicatorBtn({
  station,
  selected,
  unit,
  onPress,
  mapMarker = false,
  variant = 'status',
}: StationIndicatorBtnProps) {
  const { fontsLoaded } = useFontsContext();
  const { fontScale } = useWindowDimensions();
  const baseMarkerSize = Math.max(unit(52), unit(32 * fontScale));
  const markerSize =
    baseMarkerSize *
    (selected ? STATION_CAROUSEL_ACTIVE_PIN_SCALE : 1);
  const expansion = markerSize - unit(52);
  const isLocation = variant === 'location';
  const tone = getAvailabilityTone(station);
  const pinColor = isLocation
    ? STATION_PIN_COLORS.green
    : STATION_PIN_COLORS[tone];
  const label = isLocation ? null : getPinLabel(station);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={getPinAccessibilityLabel(station)}
      onPress={onPress}
      style={{
        position: mapMarker ? 'relative' : 'absolute',
        left: mapMarker
          ? undefined
          : unit(station.left) - expansion / 2,
        top: mapMarker
          ? undefined
          : Math.max(unit(station.top), unit(STATION_PIN_HEADER_CLEARANCE)) -
            expansion,
        width: markerSize,
        height: markerSize + unit(10),
        alignItems: 'center',
      }}
    >
      <MapPin
        size={markerSize}
        color={pinColor}
        fill={pinColor}
        strokeWidth={1.6}
        style={{ 
          position: 'absolute', 
          top: unit(5),
        }}
      />
        {label !== null ? (
        <Text
          style={{
            position: 'absolute',
            left: 0,
            top: markerSize * 0.35,
            width: markerSize,
            fontSize: unit(12),
            lineHeight: unit(16 * fontScale),
            fontFamily: fontsLoaded ? FONT_FAMILIES.primaryDisplay : undefined,
            textAlign: 'center',
            includeFontPadding: false,
            color: '#ffffff',
            textShadowColor: selected ? 'rgba(0,0,0,0.25)' : undefined,
            textShadowRadius: selected ? 2 : undefined,
          }}
        >
          {label}
        </Text>
      ) : null}
    </Pressable>
  );
}
