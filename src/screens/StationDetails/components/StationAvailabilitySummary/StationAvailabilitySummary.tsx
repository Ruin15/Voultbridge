import { FONT_FAMILIES } from '@/constants/fonts';
import { Text, View } from 'react-native';
import ChargerStatusBadge from '../../../../components/Modal/StationCard/components/ChargerStatusBadge';
import {
  STATION_DETAILS_COLORS,
  STATION_DETAILS_LAYOUT,
} from '../../constants/stationDetails.constants';
import type { StationDetailsViewModel } from '../../types/stationDetails.types';

type StationAvailabilitySummaryProps = {
  station: StationDetailsViewModel;
  outputs: string[];
  fontsLoaded: boolean;
  unit: (value: number) => number;
};

export default function StationAvailabilitySummary({
  station,
  outputs,
  fontsLoaded,
  unit,
}: StationAvailabilitySummaryProps) {
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: unit(STATION_DETAILS_LAYOUT.availabilityChipGap),
      }}
    >
      <ChargerStatusBadge
        tone={station.availabilityTone}
        variant="screen"
        label={station.availabilityLabel}
        accessibilityLabel={station.availabilityAccessibilityLabel}
        fontsLoaded={fontsLoaded}
        unit={unit}
      />
      {outputs.map((output) => (
        <View
          key={output}
          style={{
            maxWidth: '100%',
            paddingHorizontal: unit(STATION_DETAILS_LAYOUT.chipHorizontalPadding),
            paddingVertical: unit(STATION_DETAILS_LAYOUT.chipVerticalPadding),
            borderRadius: unit(STATION_DETAILS_LAYOUT.chipRadius),
            backgroundColor: STATION_DETAILS_COLORS.border,
          }}
        >
          <Text
            style={{
              color: STATION_DETAILS_COLORS.text,
              fontFamily: fontsLoaded ? FONT_FAMILIES.secondaryMedium : undefined,
              fontSize: unit(STATION_DETAILS_LAYOUT.labelFontSize),
            }}
          >
            {output}
          </Text>
        </View>
      ))}
    </View>
  );
}
