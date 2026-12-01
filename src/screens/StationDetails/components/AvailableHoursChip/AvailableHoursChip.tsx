import { FONT_FAMILIES } from '@/constants/fonts';
import { Clock3 } from 'lucide-react-native';
import { Text, View } from 'react-native';
import {
  STATION_DETAILS_COLORS,
  STATION_DETAILS_LAYOUT,
} from '../../constants/stationDetails.constants';

type AvailableHoursChipProps = {
  hours: string;
  fontsLoaded: boolean;
  unit: (value: number) => number;
};

export default function AvailableHoursChip({
  hours,
  fontsLoaded,
  unit,
}: AvailableHoursChipProps) {
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'center',
        gap: unit(STATION_DETAILS_LAYOUT.availableHoursLabelGap),
        maxWidth: '100%',
        paddingHorizontal: unit(
          STATION_DETAILS_LAYOUT.availableHoursChipHorizontalPadding,
        ),
        paddingVertical: unit(
          STATION_DETAILS_LAYOUT.availableHoursChipVerticalPadding,
        ),
        borderWidth: unit(STATION_DETAILS_LAYOUT.borderWidth),
        borderColor: STATION_DETAILS_COLORS.hoursChipBorder,
        borderRadius: unit(STATION_DETAILS_LAYOUT.availableHoursChipRadius),
        backgroundColor: STATION_DETAILS_COLORS.hoursChipBackground,
      }}
    >
      <Text
        style={{
          color: STATION_DETAILS_COLORS.infoText,
          fontFamily: fontsLoaded ? FONT_FAMILIES.secondaryMedium : undefined,
          fontSize: unit(STATION_DETAILS_LAYOUT.availableHoursFontSize),
          lineHeight: unit(STATION_DETAILS_LAYOUT.availableHoursLineHeight),
        }}
      >
        AVAILABLE HOUR
      </Text>
      <Clock3
        size={unit(STATION_DETAILS_LAYOUT.availableHoursIconSize)}
        color={STATION_DETAILS_COLORS.text}
      />
      <Text
        style={{
          flexShrink: 1,
          color: STATION_DETAILS_COLORS.accent,
          fontFamily: fontsLoaded ? FONT_FAMILIES.secondaryMedium : undefined,
          fontSize: unit(STATION_DETAILS_LAYOUT.availableHoursFontSize),
          lineHeight: unit(STATION_DETAILS_LAYOUT.availableHoursLineHeight),
        }}
      >
        {hours}
      </Text>
    </View>
  );
}
