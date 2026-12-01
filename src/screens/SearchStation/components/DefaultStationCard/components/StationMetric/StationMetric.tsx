import { FONT_FAMILIES } from '@/constants/fonts';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { SEARCH_STATION_COLORS } from '../../../../constants/searchStation.constants';

type StationMetricProps = {
  label: string;
  children: ReactNode;
  fontsLoaded: boolean;
  unit: (value: number) => number;
};

export default function StationMetric({
  label,
  children,
  fontsLoaded,
  unit,
}: StationMetricProps) {
  return (
    <View style={{ flex: 1, minWidth: 0, gap: unit(3) }}>
      <Text
        numberOfLines={1}
        style={{
          color: SEARCH_STATION_COLORS.mutedText,
          fontFamily: fontsLoaded ? FONT_FAMILIES.secondaryMedium : undefined,
          fontSize: unit(10),
          lineHeight: unit(15),
        }}
      >
        {label}
      </Text>
      {children}
    </View>
  );
}
