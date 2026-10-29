import {
  Poppins_400Regular,
  Poppins_600SemiBold,
} from '@expo-google-fonts/poppins';
import { BlurTargetView, type BlurViewProps } from 'expo-blur';
import { useFonts } from 'expo-font';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { Activity } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import FilterBtn from '../components/buttons/filterBtn/filterBtn';
import MyLocationBtn from '../components/buttons/myLocationBtn/MyLocationBtn';
import SearchBtn from '../components/buttons/searchBtn/searchBtn';
import StationIndicatorBtn from '../components/buttons/stationIndicatorBtn/stationIndicatorBtn';
import WalletBtn from '../components/buttons/walletBtn/WalletBtn';
import SelectVehicle from '../components/dropDowns/vehicleDropdown/selectVehicle';
import Logo from '../components/logoV/Logo';
import StationCard from '../components/Modal/StationCard/StationCard';
import { useRegisterNavigationBlurTarget } from '../components/navigation/NavigationShell';
import TabScreen from '../components/navigation/TabScreen';
import { useResponsiveUnit } from '../responsiveDesign/responsiveDesign';


const stations = [
  { id: 'north-west', left: 59.33, top: 154.66 },
  { id: 'north', left: 198.96, top: 50.38 },
  { id: 'east', left: 253.27, top: 265.47 },
  { id: 'south-west', left: 121.39, top: 363.23 },
  { id: 'south-east', left: 292.05, top: 181.53 },
];



export default function Index() {
  const { unit } = useResponsiveUnit();
  const mapBlurTarget = useRef<NonNullable<BlurViewProps['blurTarget']>['current']>(null);
  const registerNavigationBlurTarget = useRegisterNavigationBlurTarget();
  const [fontsLoaded] = useFonts({ Poppins_400Regular, Poppins_600SemiBold });
  const [selectedStation, setSelectedStation] = useState<string | null>(null);

  useEffect(() => registerNavigationBlurTarget(mapBlurTarget), [
    mapBlurTarget,
    registerNavigationBlurTarget,
  ]);

  return (
    <TabScreen>
      <View
        className="bg-[#f5f5f5]"
        style={{ flex: 1, overflow: 'hidden' }}
      >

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
          <Logo unit={unit} />

          {/* Dropdown of a selected Vehicle in glassmorphism */}
          <SelectVehicle fontsLoaded={fontsLoaded} mapBlurTarget={mapBlurTarget} unit={unit} />


          {/* Search station and filter buttons on the right side of the header */}
          <SearchBtn unit={unit} />

          {/* Filter charging stations button */}
          <FilterBtn unit={unit} />
        </View>

        <WalletBtn unit={unit} />
        <MyLocationBtn unit={unit} />

        <Link href="/animation-lab" asChild>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open Reanimated animation lab"
            style={{
              position: 'absolute',
              right: unit(16),
              bottom: unit(180),
              flexDirection: 'row',
              alignItems: 'center',
              gap: unit(6),
              paddingHorizontal: unit(12),
              paddingVertical: unit(10),
              borderRadius: unit(100),
              borderWidth: 1,
              borderColor: 'rgba(50,58,63,0.12)',
              backgroundColor: 'rgba(255,255,255,0.88)',
            }}
          >
            <Activity size={unit(14)} color="#003870" />
            <Text style={{ color: '#003870', fontSize: unit(11), fontWeight: '600' }}>
              Animation lab
            </Text>
          </Pressable>
        </Link>

        {selectedStation !== null && (
          <StationCard
            unit={unit}
            fontsLoaded={fontsLoaded}
            onClose={() => setSelectedStation(null)}
            onStartCharging={() => { }}
            onDirections={() => { }}
          />
        )}


      </View>
    </TabScreen>
  );
}
