import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';
import { BlurTargetView, type BlurViewProps } from 'expo-blur';
import { useFonts } from 'expo-font';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  Image,
  StyleSheet,
  View,
} from 'react-native';
import { HEADER_HORIZONTAL_UNITS } from '../constants/layout.constants';
import FilterBtn from '../components/buttons/filterBtn/filterBtn';
import FilterDropdown from '../components/FilterDropdown';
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
  const headerOuterInset = unit(HEADER_HORIZONTAL_UNITS.containerInset);
  const headerContentPadding = unit(HEADER_HORIZONTAL_UNITS.contentPadding);
  const headerGutter = headerOuterInset + headerContentPadding;
  const mapBlurTarget = useRef<NonNullable<BlurViewProps['blurTarget']>['current']>(null);
  const registerNavigationBlurTarget = useRegisterNavigationBlurTarget();
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });
  const [selectedStation, setSelectedStation] = useState<string | null>(null);
  const [isFilterVisible, setIsFilterVisible] = useState(false);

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


        <View
          pointerEvents="box-none"
          style={{
            position: 'absolute',
            top: unit(16),
            left: headerOuterInset,
            right: headerOuterInset,
            flexDirection: 'row',
            alignItems: 'flex-start',
            paddingTop: unit(16),
            paddingBottom: unit(12),
            paddingHorizontal: headerContentPadding,
            gap: unit(8),
          }}
        >
        
          <Logo unit={unit} />

          <SelectVehicle
            fontsLoaded={fontsLoaded}
            gutter={headerGutter}
            mapBlurTarget={mapBlurTarget}
            unit={unit}
          />


          <SearchBtn unit={unit} />

      
          <FilterBtn unit={unit} onPress={() => setIsFilterVisible(true)} />
        </View>

        <WalletBtn unit={unit} />
        <MyLocationBtn unit={unit} />

        {selectedStation !== null && (
          <StationCard
            unit={unit}
            fontsLoaded={fontsLoaded}
            onClose={() => setSelectedStation(null)}
            onStartCharging={() => { }}
            onDirections={() => { }}
          />
        )}

        <FilterDropdown
          visible={isFilterVisible}
          fontsLoaded={fontsLoaded}
          unit={unit}
          onClose={() => setIsFilterVisible(false)}
        />

      </View>
    </TabScreen>
  );
}
