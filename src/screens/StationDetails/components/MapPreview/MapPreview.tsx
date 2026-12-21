import { FONT_FAMILIES } from '@/constants/fonts';
import type { Station } from '@/src/types/station';
import { MapPin } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  STATION_DETAILS_COLORS,
  STATION_DETAILS_LAYOUT,
} from '../../constants/stationDetails.constants';
import StationPreviewMap from './StationPreviewMap';

type MapPreviewProps = {
  pinStation: Station;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  onCheckInMaps: () => void;
};

export default function MapPreview({
  pinStation,
  fontsLoaded,
  unit,
  onCheckInMaps,
}: MapPreviewProps) {
  const regularFont = fontsLoaded ? FONT_FAMILIES.secondaryRegular : undefined;

  return (
    <View
      accessibilityLabel="Station map preview"
      accessible
      style={{
        height: unit(STATION_DETAILS_LAYOUT.mapHeight),
        overflow: 'hidden',
        borderWidth: unit(STATION_DETAILS_LAYOUT.borderWidth),
        borderColor: STATION_DETAILS_COLORS.mapBorderColor,
        borderRadius: unit(STATION_DETAILS_LAYOUT.cardRadius),
      }}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <StationPreviewMap station={pinStation} unit={unit} />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Check station in Google Maps"
        onPress={onCheckInMaps}
        style={{
          position: 'absolute',
          left: unit(STATION_DETAILS_LAYOUT.cardPadding),
          bottom: unit(STATION_DETAILS_LAYOUT.cardPadding),
          maxWidth: STATION_DETAILS_LAYOUT.mapButtonWidthRatio,
          flexDirection: 'row',
          alignItems: 'center',
          gap: unit(STATION_DETAILS_LAYOUT.inlineGap),
          paddingHorizontal: unit(
            STATION_DETAILS_LAYOUT.mapButtonHorizontalPadding,
          ),
          paddingVertical: unit(
            STATION_DETAILS_LAYOUT.mapButtonVerticalPadding,
          ),
          borderWidth: unit(STATION_DETAILS_LAYOUT.borderWidth),
          borderColor: STATION_DETAILS_COLORS.mapButtonBorder,
          borderRadius: unit(STATION_DETAILS_LAYOUT.mapButtonRadius),
          backgroundColor: STATION_DETAILS_COLORS.mapButtonBackground,
        }}
      >
        <MapPin
          size={unit(STATION_DETAILS_LAYOUT.mapButtonIconSize)}
          color={STATION_DETAILS_COLORS.text}
        />
        <Text
          style={{
            flexShrink: 1,
            color: STATION_DETAILS_COLORS.text,
            fontFamily: regularFont,
            fontSize: unit(STATION_DETAILS_LAYOUT.bodyFontSize),
          }}
        >
          Check in Maps
        </Text>
      </Pressable>
    </View>
  );
}