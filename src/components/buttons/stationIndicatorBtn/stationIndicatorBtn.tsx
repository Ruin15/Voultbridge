import { MapPin } from 'lucide-react-native';
import { Pressable, Text } from 'react-native';

type StationIndicatorBtnProps = {
  station: {
    id: string;
    left: number;
    top: number;
  };
  selected: boolean;
  unit: (value: number) => number;
  onPress: () => void;
};

export default function StationIndicatorBtn({
  station,
  selected,
  unit,
  onPress,
}: StationIndicatorBtnProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Charging station, one of three ports available"
      onPress={onPress}
      style={{
        position: 'absolute',
        left: unit(station.left),
        top: unit(station.top),
        width: unit(52),
        height: unit(62),
        alignItems: 'center',
      }}
    >
      <MapPin
        size={unit(52)}
        color="#0178cf"
        fill="#0178cf"
        strokeWidth={1.6}
        style={{ position: 'absolute', top: unit(5)}}
      />
      <Text
        style={{
          position: 'absolute',
          left: 0,
          top: unit(18),
          width: unit(52),
          fontSize: unit(12),
          lineHeight: unit(14),
          textAlign: 'center',
          textShadowColor: selected ? 'rgba(0,0,0,0.25)' : undefined,
          textShadowRadius: selected ? 2 : undefined,
        }}
        className="text-center font-[sans-serif-condensed] font-bold text-white"
      >
        1/3
      </Text>
    </Pressable>
  );
}
