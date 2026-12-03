import { FONT_FAMILIES } from '@/constants/fonts';
import { Text, View } from 'react-native';
import { CHARGER_POINT_STATUS_COLORS } from '../../../../../constants/station.constants';
import type { ChargerPointAvailabilityStatus } from '../../../../../types/station';

type ChargerPointStatusProps = {
  status: ChargerPointAvailabilityStatus;
  fontsLoaded: boolean;
  unit: (value: number) => number;
};

const STATUS_LABELS: Record<ChargerPointAvailabilityStatus, string> = {
  available: 'AVAILABLE',
  'one-available': 'ONE AVAILABLE',
  occupied: 'OCCUPIED',
};

const ACCESSIBILITY_LABELS: Record<ChargerPointAvailabilityStatus, string> = {
  available: 'All slots available',
  'one-available': 'One slot available',
  occupied: 'No slots available',
};

export default function ChargerPointStatus({
  status,
  fontsLoaded,
  unit,
}: ChargerPointStatusProps) {
  return (
    <View
      accessible
      accessibilityLabel={ACCESSIBILITY_LABELS[status]}
      accessibilityRole="text"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: unit(4),
        maxWidth: '100%',
      }}
    >
      <View
        style={{
          width: unit(8),
          height: unit(8),
          borderRadius: unit(4),
          backgroundColor: CHARGER_POINT_STATUS_COLORS[status],
        }}
      />
      <Text
        style={{
          flexShrink: 1,
          color: '#323a3f',
          fontFamily: fontsLoaded ? FONT_FAMILIES.secondaryMedium : undefined,
          fontSize: unit(8),
          lineHeight: unit(15),
          textTransform: 'uppercase',
        }}
      >
        {STATUS_LABELS[status]}
      </Text>
    </View>
  );
}
