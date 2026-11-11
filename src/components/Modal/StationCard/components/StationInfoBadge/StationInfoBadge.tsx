import { Text, View } from 'react-native';

type StationInfoBadgeProps = {
  label: string;
  fontsLoaded: boolean;
  unit: (value: number) => number;
};

export default function StationInfoBadge({
  label,
  fontsLoaded,
  unit,
}: StationInfoBadgeProps) {
  return (
    <View
      style={{
        minHeight: unit(22),
        paddingHorizontal: unit(8),
        paddingVertical: unit(3),
        borderRadius: unit(5),
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#c7e8f2',
      }}
    >
      <Text
        style={{
          flexShrink: 1,
          color: '#323a3f',
          fontFamily: fontsLoaded ? 'Poppins_400Regular' : undefined,
          fontSize: unit(10),
          lineHeight: unit(15),
        }}
      >
        {label}
      </Text>
    </View>
  );
}
