import { FONT_FAMILIES } from '@/constants/fonts';
import { ArrowLeft } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import {
  STATION_DETAILS_COLORS,
  STATION_DETAILS_LAYOUT,
} from '../../constants/stationDetails.constants';

type StationDetailsHeaderProps = {
  title: string;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  onBack: () => void;
};

export default function StationDetailsHeader({
  title,
  fontsLoaded,
  unit,
  onBack,
}: StationDetailsHeaderProps) {
  const controlSize = unit(STATION_DETAILS_LAYOUT.headerControlSize);

  return (
    <View
      style={{
        minHeight: controlSize,
        flexDirection: 'row',
        alignItems: 'center',
        gap: unit(STATION_DETAILS_LAYOUT.headerGap),
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={unit(STATION_DETAILS_LAYOUT.headerHitSlop)}
        onPress={onBack}
        style={{
          width: controlSize,
          height: controlSize,
          alignItems: 'flex-start',
          justifyContent: 'center',
        }}
      >
        <ArrowLeft
          size={unit(STATION_DETAILS_LAYOUT.headerIconSize)}
          color={STATION_DETAILS_COLORS.text}
        />
      </Pressable>
      <Text
        style={{
          flex: 1,
          flexShrink: 1,
          color: STATION_DETAILS_COLORS.text,
          fontFamily: fontsLoaded ? FONT_FAMILIES.primaryDisplay : undefined,
          fontSize: unit(STATION_DETAILS_LAYOUT.titleFontSize),
          lineHeight: unit(20),
          letterSpacing: unit(STATION_DETAILS_LAYOUT.titleLetterSpacing),
          textAlign: 'center',
          textTransform: 'uppercase',
        }}
      >
        {title}
      </Text>
      <View style={{ width: controlSize }} />
    </View>
  );
}
