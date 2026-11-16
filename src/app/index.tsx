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
import StationCard from '../components/Modal/StationCard';
import { useRegisterNavigationBlurTarget } from '../components/navigation/NavigationShell';
import TabScreen from '../components/navigation/TabScreen';
import { useResponsiveUnit } from '../responsiveDesign/responsiveDesign';
import { MOCK_STATIONS } from '../constants/station.constants';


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
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null);
  const [queuedStationId, setQueuedStationId] = useState<string | null>(null);
  const [closeRequestKey, setCloseRequestKey] = useState(0);
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const selectedStation = MOCK_STATIONS.find(
    (station) => station.id === selectedStationId,
  );

  const handleStationSelection = (stationId: string) => {
    if (selectedStationId === stationId) {
      return;
    }

    if (selectedStationId !== null) {
      setQueuedStationId(stationId);
      setCloseRequestKey((current) => current + 1);
      return;
    }

    setSelectedStationId(stationId);
  };

  const handleStationClose = () => {
    const nextStationId = queuedStationId;
    setQueuedStationId(null);
    setCloseRequestKey(0);

    if (nextStationId) {
      setSelectedStationId(nextStationId);
      return;
    }

    setSelectedStationId(null);
  };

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

          {MOCK_STATIONS.map((station) => (
            <StationIndicatorBtn
              key={station.id}
              station={station}
              selected={selectedStationId === station.id}
              unit={unit}
              onPress={() => handleStationSelection(station.id)}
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

        {selectedStation ? (
          <StationCard
            key={selectedStation.id}
            station={selectedStation}
            unit={unit}
            fontsLoaded={fontsLoaded}
            onClose={handleStationClose}
            onStartCharging={() => { }}
            closeRequestKey={closeRequestKey}
          />
        ) : null}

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
