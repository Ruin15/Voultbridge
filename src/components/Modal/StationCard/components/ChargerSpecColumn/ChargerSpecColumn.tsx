import { Text, View } from 'react-native';

type ChargerSpecColumnProps = {
  label: string;
  value: string;
  font: string | undefined;
  unit: (value: number) => number;
};

export default function ChargerSpecColumn({
  label,
  value,
  font,
  unit,
}: ChargerSpecColumnProps) {
  return (
    <View style={{ flex: 1, minWidth: 0 }}>
      <Text
        numberOfLines={1}
        style={{
          color: '#42494d',
          fontSize: unit(8),
          lineHeight: unit(11),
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
          fontSize: unit(13),
          lineHeight: unit(17),
        }}
      >
        {value}
      </Text>
    </View>
  );
}
