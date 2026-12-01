import { FONT_FAMILIES } from '@/constants/fonts';
import { MapPin } from 'lucide-react-native';
import {
  ImageBackground,
  Pressable,
  Text,
  View,
} from 'react-native';
import {
  STATION_DETAILS_COLORS,
  STATION_DETAILS_LAYOUT,
} from '../../constants/stationDetails.constants';

type MapPreviewProps = {
  fontsLoaded: boolean;
  unit: (value: number) => number;
  onCheckInMaps: () => void;
};

export default function MapPreview({
  fontsLoaded,
  unit,
  onCheckInMaps,
}: MapPreviewProps) {
  const regularFont = fontsLoaded ? FONT_FAMILIES.secondaryRegular : undefined;

  return (
    <ImageBackground
      accessibilityLabel="Static map preview"
      accessible
      imageStyle={{ borderRadius: unit(STATION_DETAILS_LAYOUT.cardRadius) }}
      resizeMode="cover"
      source={require('../../../../../assets/voltbridge/map.png')}
      style={{
        height: unit(STATION_DETAILS_LAYOUT.mapHeight),
        overflow: 'hidden',
        borderWidth: unit(STATION_DETAILS_LAYOUT.borderWidth),
        borderColor: STATION_DETAILS_COLORS.mapBorderColor,
        borderRadius: unit(STATION_DETAILS_LAYOUT.cardRadius),
      }}
    >
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: STATION_DETAILS_LAYOUT.mapPinTopRatio,
          right: 0,
          bottom: 0,
          left: 0,
          alignItems: 'center',
        }}
      >
        <MapPin
          size={unit(STATION_DETAILS_LAYOUT.mapPinSize)}
          color={STATION_DETAILS_COLORS.mapPin}
        />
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
    </ImageBackground>
  );
}
