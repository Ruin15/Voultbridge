import { FONT_FAMILIES } from '@/constants/fonts';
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
import type { StationVariant } from '../../../../Station/shared/types/stationShared.types';

type ChargerStatusBadgeProps = {
  tone: AvailabilityTone;
  label: StationAvailabilityLabel;
  accessibilityLabel: StationAvailabilityAccessibilityLabel;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  size?: number;
  displayCount?: boolean;
  variant?: StationVariant;
};

export default function ChargerStatusBadge({
  tone,
  label,
  accessibilityLabel,
  fontsLoaded,
  unit,
  size = 10,
  displayCount = false,
  variant: _variant = 'card',
}: ChargerStatusBadgeProps) {
  const scale = size / 10;
  const availabilityParts = displayCount
    ? label.match(/^(\S+)\s+(available)$/i)
    : null;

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
          fontFamily: fontsLoaded
            ? availabilityParts
              ? FONT_FAMILIES.primaryDisplay
              : FONT_FAMILIES.secondaryMedium
            : undefined,
          fontSize: unit(size),
          lineHeight: unit(size * 1.5),
        }}
      >
        {availabilityParts ? (
          <>
            <Text>{availabilityParts[1]} </Text>
            <Text
              style={{
                fontFamily: fontsLoaded
                  ? FONT_FAMILIES.secondarySemibold
                  : undefined,
              }}
            >
              {availabilityParts[2]}
            </Text>
          </>
        ) : (
          label
        )}
      </Text>
    </View>
  );
}
