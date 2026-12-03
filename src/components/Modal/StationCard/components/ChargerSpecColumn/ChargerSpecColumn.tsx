import { Text, View } from 'react-native';

type ChargerSpecColumnProps = {
  label: string;
  value: string;
  labelFont: string | undefined;
  font: string | undefined;
  unit: (value: number) => number;
};

export default function ChargerSpecColumn({
  label,
  value,
  labelFont,
  font,
  unit,
}: ChargerSpecColumnProps) {
  return (
    <View style={{ flex: 1, minWidth: 0 }}>
      <Text
        numberOfLines={1}
        style={{
          color: '#42494d',
          fontFamily: labelFont,
          fontSize: unit(8),
          lineHeight: unit(15),
        }}
      >
        {label}
      </Text>
      <Text
        numberOfLines={1}
        style={{
          marginTop: unit(3),
          color: '#164e73',
          fontFamily: font,
          fontSize: unit(14),
          lineHeight: unit(20),
        }}
      >
        {value}
      </Text>
    </View>
  );
}
