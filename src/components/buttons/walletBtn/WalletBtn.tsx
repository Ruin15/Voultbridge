import { Pressable, Text } from 'react-native';
import { Wallet } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type WalletBtnProps = {
    unit: (value: number) => number;
};

export default function WalletBtn({unit} : WalletBtnProps) {
    const insets = useSafeAreaInsets();
    const bottomOffset = unit(132) + Math.max(0, insets.bottom - unit(16));

    return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Wallet balance minus 87 pesos and 50 centavos"
                    style={{
                      left: unit(16),
                      bottom: bottomOffset,
                      width: unit(102),
                      height: unit(40),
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
                      className="font-[sans-serif-condensed] font-bold tracking-[1px] text-[#d4183d]"
                    >
                      -₱87.50
                    </Text>
                  </Pressable>

                );}