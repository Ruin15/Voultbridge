import { FONT_FAMILIES } from '@/constants/fonts';
import { MapPin } from 'lucide-react-native';
import { Text, View } from 'react-native';
import {
  STATION_DETAILS_COLORS,
  STATION_DETAILS_LAYOUT,
} from '../../constants/stationDetails.constants';

type StationInfoRowProps = {
  distance: string;
  price: string | null;
  idleFee: string;
  fontsLoaded: boolean;
  unit: (value: number) => number;
};

export default function StationInfoRow({
  distance,
  price,
  idleFee,
  fontsLoaded,
  unit,
}: StationInfoRowProps) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: unit(STATION_DETAILS_LAYOUT.infoRowGap),
        paddingTop: unit(STATION_DETAILS_LAYOUT.infoRowPaddingTop),
        paddingBottom: unit(STATION_DETAILS_LAYOUT.infoRowPaddingBottom),
        borderBottomWidth: unit(STATION_DETAILS_LAYOUT.borderWidth),
        borderBottomColor: STATION_DETAILS_LAYOUT.infoRowDividerColor,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: unit(STATION_DETAILS_LAYOUT.smallGap),
        }}
      >
        <MapPin
          size={unit(STATION_DETAILS_LAYOUT.infoIconSize)}
          color={STATION_DETAILS_COLORS.accent}
        />
        <Text style={infoValueStyle(fontsLoaded, unit)}>{distance}</Text>
      </View>
      {[
        { key: 'price', value: price ?? 'Unavailable' },
        { key: 'idle-fee', value: idleFee },
      ].map(({ key, value }) => (
        <View
          key={key}
          style={{
            minWidth: 0,
            flexShrink: 1,
          }}
        >
          <Text style={infoValueStyle(fontsLoaded, unit)}>
            {value}
          </Text>
        </View>
      ))}
    </View>
  );
}

function infoValueStyle(
  fontsLoaded: boolean,
  unit: (value: number) => number,
) {
  return {
    flexShrink: 1,
    color: STATION_DETAILS_COLORS.infoText,
    fontFamily: fontsLoaded ? FONT_FAMILIES.secondaryMedium : undefined,
    fontSize: unit(STATION_DETAILS_LAYOUT.infoValueFontSize),
    lineHeight: unit(STATION_DETAILS_LAYOUT.infoValueLineHeight),
  };
}
