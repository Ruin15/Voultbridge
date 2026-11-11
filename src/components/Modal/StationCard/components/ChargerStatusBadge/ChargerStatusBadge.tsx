import { Text, View } from 'react-native';
import {
  AVAILABILITY_BADGE_COLORS,
  AVAILABILITY_BADGE_TEXT_COLORS,
} from '../../../../../constants/station.constants';
import type {
  AvailabilityTone,
  StationAvailabilityAccessibilityLabel,
  StationAvailabilityLabel,
} from '../../../../../types/station';

type ChargerStatusBadgeProps = {
  tone: AvailabilityTone;
  label: StationAvailabilityLabel;
  accessibilityLabel: StationAvailabilityAccessibilityLabel;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  size?: number;
};

export default function ChargerStatusBadge({
  tone,
  label,
  accessibilityLabel,
  fontsLoaded,
  unit,
  size = 10,
}: ChargerStatusBadgeProps) {
  const scale = size / 10;

  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="text"
      style={{
        alignSelf: 'flex-start',
        maxWidth: '100%',
        flexShrink: 1,
        paddingHorizontal: unit(8 * scale),
        paddingVertical: unit(2 * scale),
        borderWidth: 1,
        borderColor: 'rgba(50,58,63,0.08)',
        borderRadius: unit(4 * scale),
        backgroundColor: AVAILABILITY_BADGE_COLORS[tone],
      }}
    >
      <Text
        style={{
          flexShrink: 1,
          color: AVAILABILITY_BADGE_TEXT_COLORS[tone],
          fontFamily: fontsLoaded ? 'Poppins_500Medium' : undefined,
          fontSize: unit(size),
          lineHeight: unit(size * 1.5),
        }}
      >
        {label}
      </Text>
    </View>
  );
}
