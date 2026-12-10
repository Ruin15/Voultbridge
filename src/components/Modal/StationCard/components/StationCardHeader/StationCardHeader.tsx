import { FONT_FAMILIES } from '@/constants/fonts';
import { MapPin, X } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import type {
  AvailabilityTone,
  Station,
  StationAvailabilityAccessibilityLabel,
  StationAvailabilityLabel,
} from '../../../../../types/station';
import ChargerStatusBadge from '../ChargerStatusBadge';
import StationInfoBadge from '../StationInfoBadge';

export type StationCardHeaderProps = {
  station: Station;
  tone: AvailabilityTone;
  availabilityLabel: StationAvailabilityLabel;
  accessibilityLabel: StationAvailabilityAccessibilityLabel;
  distanceLabel: string;
  lowestPriceLabel: string | null;
  idleFeeLabel: string;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  onClose: () => void;
};

export default function StationCardHeader({
  station,
  tone,
  availabilityLabel,
  accessibilityLabel,
  distanceLabel,
  lowestPriceLabel,
  idleFeeLabel,
  fontsLoaded,
  unit,
  onClose,
}: StationCardHeaderProps) {
  const regularFont = fontsLoaded ? FONT_FAMILIES.secondaryRegular : undefined;
  const semiboldFont = fontsLoaded ? FONT_FAMILIES.secondarySemibold : undefined;

  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: unit(6) }}>
        <View
          style={{
            flex: 1,
            minWidth: 0,
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: unit(6),
          }}
        >
          <ChargerStatusBadge
            tone={tone}
            variant="card"
            label={availabilityLabel}
            accessibilityLabel={accessibilityLabel}
            fontsLoaded={fontsLoaded}
            unit={unit}
          />
          <StationInfoBadge
            label="22 kW AC"
            fontsLoaded={fontsLoaded}
            unit={unit}
          />
          <StationInfoBadge
            label="22 kW DC"
            fontsLoaded={fontsLoaded}
            unit={unit}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close station details"
          onPress={onClose}
          hitSlop={unit(6)}
          style={{
            width: unit(28),
            height: unit(28),
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: 'rgba(50,58,63,0.16)',
            borderRadius: unit(14),
          }}
        >
          <X size={unit(14)} color="#8f9294" strokeWidth={1.5} />
        </Pressable>
      </View>

      <Text
        style={{
          marginTop: unit(5),
          color: '#323a3f',
          fontFamily: semiboldFont,
          fontSize: unit(16),
          lineHeight: unit(24),
        }}
      >
        {station.name}
      </Text>

      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          columnGap: unit(12),
          rowGap: unit(3),
          marginTop: unit(4),
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: unit(3) }}>
          <MapPin size={unit(12)} color="#003870" strokeWidth={2} />
          <Text
            style={{
              color: '#003870',
              fontFamily: semiboldFont,
              fontSize: unit(10),
              lineHeight: unit(14),
            }}
          >
            {distanceLabel}
          </Text>
        </View>
        {lowestPriceLabel ? (
          <Text
            style={{
              color: '#5f6366',
              fontFamily: regularFont,
              fontSize: unit(10),
              lineHeight: unit(14),
            }}
          >
            {lowestPriceLabel}
          </Text>
        ) : null}
        <Text
          style={{
            color: '#5f6366',
            fontFamily: regularFont,
            fontSize: unit(10),
            lineHeight: unit(14),
          }}
        >
          {idleFeeLabel}
        </Text>
      </View>
    </>
  );
}
