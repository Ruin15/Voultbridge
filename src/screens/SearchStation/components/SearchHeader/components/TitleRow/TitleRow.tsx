import { FONT_FAMILIES } from '@/constants/fonts';
import { ArrowLeft, Headphones } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import {
  SEARCH_STATION_COLORS,
} from '../../../../constants/searchStation.constants';
import type { SearchHeaderProps } from '../../../../types/searchStation.types';

type TitleRowProps = Pick<SearchHeaderProps, 'fontsLoaded' | 'unit' | 'onBack'>;

export default function TitleRow({
  fontsLoaded,
  unit,
  onBack,
}: TitleRowProps) {
  const displayFont = fontsLoaded ? FONT_FAMILIES.primaryDisplay : undefined;
  const controlSize = unit(34);

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: unit(8) }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={unit(6)}
        onPress={onBack}
        style={{
          width: controlSize,
          height: controlSize,
          alignItems: 'flex-start',
          justifyContent: 'center',
        }}
      >
        <ArrowLeft size={unit(20)} color={SEARCH_STATION_COLORS.text} />
      </Pressable>
      <Text
        numberOfLines={1}
        style={{
          flex: 1,
          color: SEARCH_STATION_COLORS.text,
          fontFamily: displayFont,
          fontSize: unit(14),
          lineHeight: unit(20),
          letterSpacing: unit(1),
          textAlign: 'center',
          textTransform: 'uppercase',
        }}
      >
        Station Search
      </Text>
      <View
        accessible
        accessibilityLabel="Customer support"
        style={{
          width: controlSize,
          height: controlSize,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: SEARCH_STATION_COLORS.border,
          borderRadius: controlSize / 2,
        }}
      >
        <Headphones size={unit(16)} color={SEARCH_STATION_COLORS.accent} />
      </View>
    </View>
  );
}
