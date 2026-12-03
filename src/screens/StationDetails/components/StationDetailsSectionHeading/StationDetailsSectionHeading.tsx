import { FONT_FAMILIES } from '@/constants/fonts';
import { Text } from 'react-native';
import {
  STATION_DETAILS_COLORS,
  STATION_DETAILS_LAYOUT,
} from '../../constants/stationDetails.constants';

type StationDetailsSectionHeadingProps = {
  title: string;
  fontsLoaded: boolean;
  unit: (value: number) => number;
};

export default function StationDetailsSectionHeading({
  title,
  fontsLoaded,
  unit,
}: StationDetailsSectionHeadingProps) {
  return (
    <Text
      style={{
        color: STATION_DETAILS_COLORS.mutedText,
        fontFamily: fontsLoaded ? FONT_FAMILIES.secondaryMedium : undefined,
        fontSize: unit(STATION_DETAILS_LAYOUT.sectionHeadingFontSize),
        lineHeight: unit(STATION_DETAILS_LAYOUT.sectionHeadingLineHeight),
      }}
    >
      {title}
    </Text>
  );
}
