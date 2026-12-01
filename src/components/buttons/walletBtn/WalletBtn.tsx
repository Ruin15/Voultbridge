import { FONT_CLASSES } from '@/constants/fonts';
import { useFontsContext } from '@/context/FontsContext';
import { Pressable, Text } from 'react-native';
import { Wallet } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WALLET_BUTTON_LAYOUT } from '../../../constants/layout.constants';

type WalletBtnProps = {
    unit: (value: number) => number;
};

export default function WalletBtn({unit} : WalletBtnProps) {
    const insets = useSafeAreaInsets();
    const { fontsLoaded } = useFontsContext();
    const bottomOffset = unit(WALLET_BUTTON_LAYOUT.bottom) + Math.max(0, insets.bottom - unit(16));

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
                      paddingHorizontal: unit(14),
                      gap: unit(6),
                      flexDirection: 'row',
                      alignItems: 'center',
                      borderRadius: unit(100),
                      borderWidth: 1,
                      borderColor: '#0178cf',
                      backgroundColor: 'rgba(255,255,255,0.45)',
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
                  </Pressable>

                );}