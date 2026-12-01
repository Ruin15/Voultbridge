import { FONT_FAMILIES } from '@/constants/fonts';
import { Plus } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

type AddVehicleProps = {
  unit: (value: number) => number;
  fontsLoaded: boolean;
  onPress?: () => void;
};

// Reusable add-vehicle action row.
export default function AddVehicle({
  unit,
  fontsLoaded,
  onPress,
}: AddVehicleProps) {
  const semiboldFont = fontsLoaded ? FONT_FAMILIES.secondarySemibold : undefined;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Add new vehicle"
      onPress={onPress}
      style={{
        flex: 1,
        minHeight: unit(64),
        flexDirection: 'row',
        alignItems: 'center',
        gap: unit(12),
        paddingHorizontal: unit(12),
        backgroundColor: '#ffffff',
      }}
    >
      <View
        style={{
          width: unit(40),
          height: unit(40),
          borderRadius: unit(20),
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: '#aeb3b7',
          backgroundColor: '#ffffff',
        }}
      >
        <Plus size={unit(20)} color="#8e9498" strokeWidth={1.5} />
      </View>

      <Text
        style={{
          color: '#323a3f',
          fontFamily: semiboldFont,
          fontSize: unit(14),
          lineHeight: unit(20),
        }}
      >
        Add New Vehicle
      </Text>
    </Pressable>
  );
} 