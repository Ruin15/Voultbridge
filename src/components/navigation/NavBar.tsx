import { BlurView } from 'expo-blur';
import { View, Pressable, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { RefObject } from 'react';
import {
  Inbox,
  MapPin,
  QrCode,
  UserRound,
  Zap,
} from 'lucide-react-native';

type NavBarProps ={
    unit: (value: number) => number;
    mapBlurTarget: RefObject<View | null>;
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

const tabs = [
  { label: 'Stations', Icon: MapPin },
  { label: 'Sessions', Icon: Zap },
  { label: 'Scan', Icon: QrCode },
  { label: 'Inbox', Icon: Inbox },
  { label: 'Account', Icon: UserRound },
];

// ethier i make this into component for reuse or destroy this existing code
function IconImage({
  Icon,
  size,
  color = '#323a3f',
  strokeWidth = 1.7,
}: {
  Icon: typeof MapPin;
  size: number;
  color?: string;
  strokeWidth?: number;
}) {
  return <Icon size={size} color={color} strokeWidth={strokeWidth} />;
}


export default function NavBar({ unit, mapBlurTarget, activeTab, setActiveTab }: NavBarProps) {

    return (
        <View
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    paddingHorizontal: unit(16),
                    paddingVertical: unit(16),
                  }}
                >
                  <BlurView
                    blurTarget={mapBlurTarget}
                    intensity={30}
                    tint="light"
                    blurMethod="dimezisBlurViewSdk31Plus"
                    style={{
                      flexDirection: 'row',
                      alignItems: 'flex-end',
                      justifyContent: 'space-between',
                      borderWidth: 1,
                      borderColor: 'rgba(50,58,63,0.08)',
                      backgroundColor: 'rgba(165, 224, 233, 0.12)',
                      borderRadius: unit(1000),
                      height: unit(96),
                      paddingTop: unit(8),
                      paddingBottom: unit(20),
                      paddingHorizontal: unit(34),
                      overflow: 'hidden',
                    }}
                  >
                    {tabs.map(({ label, Icon }) => {
                      const isActive = activeTab === label;
                      const isScan = label === 'Scan';
                      const hasSelectedBackground = isActive && !isScan;
                      const iconSize = unit(isScan ? 22 : 19);
                      const iconColor = isActive || isScan ? '#fff' : 'rgba(50,58,63,0.5)';
        
                      return (
                        <Pressable
                          key={label}
                          accessibilityRole="button"
                          accessibilityLabel={label}
                          accessibilityState={{ selected: isActive }}
                          onPress={() => setActiveTab(label)}
                          style={{
                            alignItems: 'center',
                            justifyContent: 'flex-end',
                            gap: unit(4),
                            minWidth: unit(isScan ? 52 : 40),
                          }}
                        >
                          {isScan ? (
                            <LinearGradient
                              colors={['#0178cf', 'rgba(0,127,218,0.08)']}
                              locations={[0.06, 0.4]}
                              style={{
                                width: unit(52),
                                height: unit(52),
                                borderRadius: unit(100),
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderWidth: 1,
                                borderColor: 'rgba(0,127,218,0.12)',
                              }}
                            >
                              <IconImage Icon={Icon} size={iconSize} color={iconColor} />
                            </LinearGradient>
                          ) : (
                            <View
                              style={{
                                width: unit(40),
                                height: unit(40),
                                borderRadius: unit(1000),
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: hasSelectedBackground ? '#003870' : 'transparent',
                                overflow: 'hidden',
                              }}
                            >
                              <IconImage Icon={Icon} size={iconSize} color={iconColor} strokeWidth={1.5} />
                            </View>
                          )}
                          <Text
                            numberOfLines={1}
                            style={{ fontSize: unit(8), letterSpacing: unit(1) }}
                            className={`text-center font-[sans-serif-condensed] font-medium uppercase leading-[10px] ${
                              isActive ? 'text-[#323a3f]' : 'text-[rgba(50,58,63,0.5)]'
                            }`}
                          >
                            {label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </BlurView>
                </View>
    );
}