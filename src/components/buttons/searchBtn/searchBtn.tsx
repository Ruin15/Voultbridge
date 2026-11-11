import { router } from 'expo-router';
import { Search } from 'lucide-react-native';
import { Pressable } from 'react-native';

type SearchBtnProps = {
  unit: (value: number) => number;
};

export default function SearchBtn({ unit }: SearchBtnProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Search charging stations"
      onPress={() => router.push('/search')}
      style={{
        width: unit(50),
        height: unit(50),
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: unit(100),
        borderWidth: 1,
        borderColor: 'rgba(50,58,63,0.12)',
        backgroundColor: 'rgba(255,255,255,0.25)',
      }}
    >
      <Search size={unit(20)} color="#323a3f" strokeWidth={1.7} />
    </Pressable>
  );
}
