import { Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import { BlurTargetView, BlurView } from 'expo-blur';
import { useFonts } from 'expo-font';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import {
  CarFront,
  ChevronDown,
  Inbox,
  LocateFixed,
  MapPin,
  QrCode,
  Search,
  SlidersHorizontal,
  UserRound,
  Wallet,
  Zap,
} from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

const DESIGN_WIDTH = 401.481;
const DESIGN_HEIGHT = 873.75;

const stations = [
  { id: 'north-west', left: 59.33, top: 154.66 },
  { id: 'north', left: 198.96, top: 50.38 },
  { id: 'east', left: 253.27, top: 265.47 },
  { id: 'south-west', left: 121.39, top: 363.23 },
  { id: 'south-east', left: 292.05, top: 181.53 },
];

const tabs = [
  { label: 'Stations', Icon: MapPin },
  { label: 'Sessions', Icon: Zap },
  { label: 'Scan', Icon: QrCode },
  { label: 'Inbox', Icon: Inbox },
  { label: 'Account', Icon: UserRound },
];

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

export default function Index() {
  const { width, height } = useWindowDimensions();
  const scale = Math.min(width / DESIGN_WIDTH, height / DESIGN_HEIGHT);
  const unit = (value: number) => value * scale;
  const mapBlurTarget = useRef<View | null>(null);
  const [fontsLoaded] = useFonts({ Poppins_600SemiBold });
  const [activeTab, setActiveTab] = useState('Stations');
  const [selectedStation, setSelectedStation] = useState<string | null>(null);

  return (
    <View
      className="bg-[#f5f5f5]"
      style={{ flex: 1, overflow: 'hidden' }}
    >
      {/* <StatusBar hidden /> */}
      <BlurTargetView
        ref={mapBlurTarget}
        style={StyleSheet.absoluteFill}
      >
              <Image
                source={require('../../assets/voltbridge/map.png')}
                resizeMode="cover"
                style={{
                  position: 'absolute',
                  width: unit(870),
                  height: unit(870),
                  left: unit(-211),
                  top: unit(-31),
                }}
              />

              {stations.map((station) => (
                <Pressable
                  key={station.id}
                  accessibilityRole="button"
                  accessibilityLabel="Charging station, one of three ports available"
                  onPress={() => setSelectedStation(station.id)}
                  style={{
                    position: 'absolute',
                    left: unit(station.left),
                    top: unit(station.top),
                    width: unit(52),
                    height: unit(62),
                    alignItems: 'center',
                  }}
                >
                  <MapPin
                    size={unit(52)}
                    color="#0178cf"
                    fill="#0178cf"
                    strokeWidth={1.6}
                    style={{ position: 'absolute', top: unit(5) }}
                  />
                  <Text
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: unit(18),
                      width: unit(52),
                      fontSize: unit(12),
                      lineHeight: unit(14),
                      textAlign: 'center',
                      textShadowColor:
                        selectedStation === station.id
                          ? 'rgba(0,0,0,0.25)'
                          : undefined,
                      textShadowRadius: selectedStation === station.id ? 2 : undefined,
                    }}
                    className="text-center font-[sans-serif-condensed] font-bold text-white"
                  >
                    1/3
                  </Text>
                </Pressable>
              ))}

        <LinearGradient
          colors={['#0178cf', '#012d4d']}
          style={{
            position: 'absolute',
            left: unit(229 - 55 + 10),
            top: unit(488 - 81 + 10),
            width: unit(16),
            height: unit(16),
            borderRadius: unit(8),
            borderWidth: unit(1),
            borderColor: '#ced4da',
            shadowColor: '#000',
            shadowOpacity: 0.2,
            shadowRadius: unit(3),
            shadowOffset: { width: 0, height: unit(1) },
            elevation: 2,
          }}
        />
          </BlurTargetView>

      {/* header the search and filter buttons, vehicle selection, and logo */}
          <View
            style={{
              position: 'absolute',
              top: unit(16),
              left: unit(12),
              right: unit(12),
              flexDirection: 'row',
              alignItems: 'center',
              borderRadius: unit(100),
              paddingTop: unit(16),
              paddingBottom: unit(12),
              paddingHorizontal: unit(16),
              gap: unit(8),
            }}
          >

              {/* Voltbridge LOgo  */}
              <LinearGradient
                colors={['#0178cf', '#012d4d']}
                style={{
                  width: unit(40),
                  height: unit(40),
                  borderRadius: unit(20),
                  overflow: 'hidden',
                }}
              >
                <Image
                  source={require('../../assets/voltbridge/logo.png')}
                  resizeMode="contain"
                  style={{
                    position: 'absolute',
                    width: unit(70),
                    height: unit(70),
                    left: unit(0),
                    top: unit(-15),
                  }}
                />
              </LinearGradient>

                  {/* Dropdown of a selected Vehicle in glassmorphism */}
                <Pressable
                accessibilityRole="button"
                accessibilityLabel="Select vehicle"
                className="border border-[rgba(50,58,63,0.08)] bg-[rgba(255,255,255,0.3)]"
                style={{
                  flex: 1,
                  minWidth: 0,
                  flexDirection: 'row',
                  alignItems: 'center',
                  height: unit(40),
                  borderRadius: unit(100),
                }}
              >
                  <BlurView
                    blurTarget={mapBlurTarget}
                    intensity={30}
                    tint="light"
                    blurMethod="dimezisBlurViewSdk31Plus"
                    style={{
                      flex: 1,
                      minWidth: 0,
                      flexDirection: 'row',
                      alignItems: 'center',
                      height: unit(40),
                      paddingHorizontal: unit(12),
                      gap: unit(8),
                      borderRadius: unit(100),
                      borderWidth: 1,
                      borderColor: 'rgba(50,58,63,0.08)',
                      backgroundColor: 'rgba(255,255,255,0.3)',
                    }}
                  >
                <IconImage Icon={CarFront} size={unit(13)} />
                <Text
                  numberOfLines={1}
                  style={{ fontSize: unit(14), lineHeight: unit(20) }}
                  className={`flex-1 font-semibold text-[#323a3f] ${
                    fontsLoaded ? 'font-[Poppins_600SemiBold]' : ''
                  }`}
                >
                  Tesla Model 3
                </Text>
                <IconImage Icon={ChevronDown} size={unit(13)} />
                  </BlurView>
              </Pressable>



                  {/* Search station and filter buttons on the right side of the header */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Search charging stations"
                style={{
                  width: unit(40),
                  height: unit(40),
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: unit(100),
                  borderWidth: 1,
                  borderColor: 'rgba(50,58,63,0.12)',
                  backgroundColor: 'rgba(255,255,255,0.25)',
                }}
              >
                <IconImage Icon={Search} size={unit(15)} />
              </Pressable>

                  {/* Filter charging stations button */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Filter charging stations"
                style={{
                  width: unit(40),
                  height: unit(40),
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: unit(100),
                  borderWidth: 1,
                  borderColor: 'rgba(50,58,63,0.12)',
                  backgroundColor: 'rgba(255,255,255,0.25)',
                }}
              >
                <IconImage Icon={SlidersHorizontal} size={unit(14)} />
              </Pressable>


          </View>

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
            <IconImage Icon={Wallet} size={unit(12)} />
            <Text
              style={{ fontSize: unit(12) }}
              className="font-[sans-serif-condensed] font-bold tracking-[1px] text-[#d4183d]"
            >
              -₱87.50
            </Text>
          </Pressable>

            {/* My location  Indicator */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Center map on your location"
            style={{
              right: unit(16),
              bottom: unit(132),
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
            <IconImage Icon={LocateFixed} size={unit(15)} />
          </Pressable>

        <View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            paddingHorizontal: unit(12),
            paddingVertical: unit(16),
          }}
        >
          <BlurView
            blurTarget={mapBlurTarget}
            intensity={55}
            tint="light"
            blurMethod="dimezisBlurViewSdk31Plus"
            style={{
              flexDirection: 'row',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              borderWidth: 1,
              borderColor: 'rgba(50,58,63,0.08)',
              backgroundColor: 'rgba(165,224,233,0.36)',
              borderRadius: unit(1000),
              height: unit(96),
              paddingTop: unit(8),
              paddingBottom: unit(20),
              paddingHorizontal: unit(34),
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
                        borderRadius: unit(26),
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
                        borderRadius: unit(20),
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: hasSelectedBackground ? '#003870' : 'transparent',
                      }}
                    >
                      <IconImage Icon={Icon} size={iconSize} color={iconColor} />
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
    </View>
  );
}
