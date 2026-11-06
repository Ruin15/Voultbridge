import { Locate } from 'lucide-react-native';
import { Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type MyLocationBtnProps = {
    unit: (value: number) => number;
};


export default function MyLocationBtn({ unit }: MyLocationBtnProps) {
    const insets = useSafeAreaInsets();
    const bottomOffset = unit(132) + Math.max(0, insets.bottom - unit(16));

    return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Center map on your location"
            style={{
              right: unit(16),
              bottom: bottomOffset,
              width: unit(36),
              height: unit(36),
              position: 'absolute',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: unit(100),
              borderWidth: 1,
              borderColor: 'rgba(50,58,63,0.12)',
              backgroundColor: 'rgba(255,255,255,0.12)',
            }}
          >
            <Locate size={unit(15)} />
          </Pressable>
    );}