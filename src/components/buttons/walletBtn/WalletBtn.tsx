import { FONT_CLASSES } from '@/constants/fonts';
import { useFontsContext } from '@/context/FontsContext';
import type { BlurViewProps } from 'expo-blur';
import { Pressable, Text } from 'react-native';
import { Wallet } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WALLET_BUTTON_LAYOUT } from '../../../constants/layout.constants';
import GlassSurface from '../../GlassSurface';

type WalletBtnProps = {
  unit: (value: number) => number;
  blurTarget: NonNullable<BlurViewProps['blurTarget']>;
};

export default function WalletBtn({ unit, blurTarget }: WalletBtnProps) {
  const insets = useSafeAreaInsets();
  const { fontsLoaded } = useFontsContext();
  const bottomOffset =
    unit(WALLET_BUTTON_LAYOUT.bottom) + Math.max(0, insets.bottom - unit(16));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Wallet balance minus 87 pesos and 50 centavos"
      style={{
        left: unit(WALLET_BUTTON_LAYOUT.left),
        bottom: bottomOffset,
        width: unit(WALLET_BUTTON_LAYOUT.width),
        height: unit(WALLET_BUTTON_LAYOUT.height),
        position: 'absolute',
      }}
    >
      <GlassSurface
        blurTarget={blurTarget}
        radius={unit(100)}
        borderColor="#0178cf"
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: unit(14),
          gap: unit(6),
        }}
      >
        <Wallet size={unit(12)} />
        <Text
          style={{ fontSize: unit(12) }}
          className={`tracking-[1px] text-[#d4183d] ${
            fontsLoaded ? FONT_CLASSES.primaryDisplay : ''
          }`}
        >
          -₱87.50
        </Text>
      </GlassSurface>
    </Pressable>
  );
}