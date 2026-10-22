import {
  Poppins_400Regular,
  Poppins_600SemiBold,
} from '@expo-google-fonts/poppins';
import { BlurTargetView } from 'expo-blur';
import { useFonts } from 'expo-font';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import {
  Image,
  StyleSheet,
  View,
} from 'react-native';
import StationIndicatorBtn from '../components/buttons/stationIndicatorBtn/stationIndicatorBtn';
import SearchBtn from '../components/buttons/searchBtn/searchBtn';
import FilterBtn from '@/components/buttons/filterBtn/filterBtn';
import Logo from '@/components/logoV/Logo';
import { useResponsiveUnit } from '@/responsiveDesign/responsiveDesign';
import SelectVehicle from '@/components/dropDowns/vehicleDropdown/selectVehicle';
import WalletBtn from '@/components/buttons/walletBtn/WalletBtn';
import MyLocationBtn from '@/components/buttons/myLocationBtn/MyLoactionBtn';
import NavBar from '@/components/navigation/NavBar';
import StationCard from '@/components/Modal/StationCard/StationCard';






const stations = [
  { id: 'north-west', left: 59.33, top: 154.66 },
  { id: 'north', left: 198.96, top: 50.38 },
  { id: 'east', left: 253.27, top: 265.47 },
  { id: 'south-west', left: 121.39, top: 363.23 },
  { id: 'south-east', left: 292.05, top: 181.53 },
];

// const tabs = [
//   { label: 'Stations', Icon: MapPin },
//   { label: 'Sessions', Icon: Zap },
//   { label: 'Scan', Icon: QrCode },
//   { label: 'Inbox', Icon: Inbox },
//   { label: 'Account', Icon: UserRound },
// ];

// ethier i make this into component for reuse or destroy this existing code
// function IconImage({
//   Icon,
//   size,
//   color = '#323a3f',
//   strokeWidth = 1.7,
// }: {
//   Icon: typeof MapPin;
//   size: number;
//   color?: string;
//   strokeWidth?: number;
// }) {
//   return <Icon size={size} color={color} strokeWidth={strokeWidth} />;
// }

export default function Index() {
  const { unit } = useResponsiveUnit();
  const mapBlurTarget = useRef<View>(null);
  const [fontsLoaded] = useFonts({ Poppins_400Regular, Poppins_600SemiBold });
  const [activeTab, setActiveTab] = useState('Stations');
  const [selectedStation, setSelectedStation] = useState<string | null>(null);

  return (
    <View
      className="bg-[#f5f5f5]"
      style={{ flex: 1, overflow: 'hidden' }}
    >
      {/* <StatusBar hidden /> */}
      {/* mapview */}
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
                  height: unit(1024),
                  left: unit(-311),
                  top: unit(-20),
                }}
              />

              {stations.map((station) => (
                <StationIndicatorBtn
                  key={station.id}
                  station={station}
                  selected={selectedStation === station.id}
                  unit={unit}
                  onPress={() => setSelectedStation(station.id)}
                />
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
              <Logo unit = {unit}/>

              {/* Dropdown of a selected Vehicle in glassmorphism */}
              <SelectVehicle fontsLoaded={fontsLoaded} mapBlurTarget={mapBlurTarget} unit={unit} />


              {/* Search station and filter buttons on the right side of the header */}
              <SearchBtn unit={unit} />

              {/* Filter charging stations button */}
              <FilterBtn unit={unit} />
          </View>

          <WalletBtn unit={unit} />
          <MyLocationBtn unit={unit} />

            {/* nav bar section */}
            <NavBar unit={unit} mapBlurTarget={mapBlurTarget} activeTab={activeTab} setActiveTab={setActiveTab} />

          {selectedStation !== null && (
            <StationCard
              unit={unit}
              fontsLoaded={fontsLoaded}
              onClose={() => setSelectedStation(null)}
              onStartCharging={() => {}}
              onDirections={() => {}}
            />
          )}
    
    
    
       {/* <View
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
        </View> */}

    </View>
  );
}
