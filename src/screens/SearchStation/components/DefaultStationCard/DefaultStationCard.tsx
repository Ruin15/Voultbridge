import { FONT_FAMILIES } from '@/constants/fonts';
import { MapPin } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import ChargerStatusBadge from '../../../../components/Modal/StationCard/components/ChargerStatusBadge';
import {
  SEARCH_STATION_COLORS,
  SEARCH_STATION_LAYOUT,
} from '../../constants/searchStation.constants';
import type { DefaultStationCardProps } from '../../types/searchStation.types';
import StationMetric from './components/StationMetric';

export default function DefaultStationCard({
  station,
  fontsLoaded,
  unit,
  onPress,
}: DefaultStationCardProps) {
  const mediumFont = fontsLoaded ? FONT_FAMILIES.secondaryMedium : undefined;
  const semiboldFont = fontsLoaded ? FONT_FAMILIES.secondarySemibold : undefined;
  const displayFont = fontsLoaded ? FONT_FAMILIES.primaryDisplay : undefined;
  const outputLabel = station.powerOutputs.join(' / ') || 'Unavailable';
  const distanceParts = station.distanceLabel.match(/^(\S+)(\s.+)$/);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View station ${station.name}`}
      onPress={onPress}
      style={{
        padding: unit(SEARCH_STATION_LAYOUT.cardPadding),
        borderWidth: 1,
        borderColor: SEARCH_STATION_COLORS.border,
        borderRadius: unit(SEARCH_STATION_LAYOUT.cardRadius),
        backgroundColor: SEARCH_STATION_COLORS.background,
      }}
    >
      <Text
        numberOfLines={1}
        ellipsizeMode="tail"
        style={{
          color: SEARCH_STATION_COLORS.text,
          fontFamily: semiboldFont,
          fontSize: unit(14),
          lineHeight: unit(20),
        }}
      >
        {station.name}
      </Text>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: unit(4),
          marginTop: unit(2),
        }}
      >
        <MapPin size={unit(12)} color={SEARCH_STATION_COLORS.text} />
        <Text
          numberOfLines={1}
          style={{
            flexShrink: 1,
            color: SEARCH_STATION_COLORS.mutedText,
            fontFamily: mediumFont,
            fontSize: unit(12),
            lineHeight: unit(20),
          }}
        >
          {distanceParts ? (
            <>
              <Text style={{ fontFamily: displayFont }}>
                {distanceParts[1]}
              </Text>
              <Text style={{ fontFamily: mediumFont }}>
                {distanceParts[2]}
              </Text>
            </>
          ) : (
            station.distanceLabel
          )}
        </Text>
      </View>

      <View
        style={{
          height: 1,
          marginTop: unit(8),
          backgroundColor: SEARCH_STATION_COLORS.divider,
        }}
      />

      <View style={{ flexDirection: 'row', gap: unit(SEARCH_STATION_LAYOUT.metricGap), paddingTop: unit(8) }}>
        <StationMetric label="Price/kWh" fontsLoaded={fontsLoaded} unit={unit}>
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={{
              color: SEARCH_STATION_COLORS.text,
              fontFamily: displayFont,
              fontSize: unit(12),
              lineHeight: unit(20),
            }}
          >
            {station.lowestPriceValueLabel ?? 'Unavailable'}
          </Text>
        </StationMetric>
        <StationMetric label="Charge points" fontsLoaded={fontsLoaded} unit={unit}>
          <ChargerStatusBadge
            tone={station.availabilityTone}
            label={station.availabilityLabel}
            accessibilityLabel={station.availabilityAccessibilityLabel}
            fontsLoaded={fontsLoaded}
            unit={unit}
            displayCount
          />
        </StationMetric>
        <StationMetric label="Power output" fontsLoaded={fontsLoaded} unit={unit}>
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={{
              color: SEARCH_STATION_COLORS.text,
              fontFamily: displayFont,
              fontSize: unit(12),
              lineHeight: unit(20),
            }}
          >
            {outputLabel}
          </Text>
        </StationMetric>
      </View>
    </Pressable>
  );
}
