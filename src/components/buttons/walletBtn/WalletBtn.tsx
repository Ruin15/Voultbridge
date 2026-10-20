import { Pressable, Text } from 'react-native';
import { Wallet } from 'lucide-react-native';

type WalletBtnProps = {
    unit: (value: number) => number;
};

export default function WalletBtn({unit} : WalletBtnProps) {
    return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Wallet balance minus 87 pesos and 50 centavos"
                    style={{
                      left: unit(16),
                      bottom: unit(132),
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