import type { BlurViewProps } from 'expo-blur';
import { router } from 'expo-router';
import { Search } from 'lucide-react-native';
import { Pressable } from 'react-native';
import GlassSurface from '../../GlassSurface';

type SearchBtnProps = {
  unit: (value: number) => number;
  blurTarget: NonNullable<BlurViewProps['blurTarget']>;
};

export default function SearchBtn({ unit, blurTarget }: SearchBtnProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Search charging stations"
      onPress={() => router.push('/search')}
      style={{ width: unit(50), height: unit(50) }}
    >
      <GlassSurface
        blurTarget={blurTarget}
        radius={unit(100)}
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
      >
        <Search size={unit(20)} color="#323a3f" strokeWidth={1.7} />
      </GlassSurface>
    </Pressable>
  );
}