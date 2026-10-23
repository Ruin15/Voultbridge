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
import FilterBtn from '../components/buttons/filterBtn/filterBtn';
import Logo from '../components/logoV/Logo';
import { useResponsiveUnit } from '../responsiveDesign/responsiveDesign';
import SelectVehicle from '../components/dropDowns/vehicleDropdown/selectVehicle';
import WalletBtn from '../components/buttons/walletBtn/WalletBtn';
import MyLocationBtn from '../components/buttons/myLocationBtn/MyLocationBtn';
import NavBar from '../components/navigation/NavBar';
import StationCard from '../components/Modal/StationCard/StationCard';


const stations = [
  { id: 'north-west', left: 59.33, top: 154.66 },
  { id: 'north', left: 198.96, top: 50.38 },
  { id: 'east', left: 253.27, top: 265.47 },
  { id: 'south-west', left: 121.39, top: 363.23 },
  { id: 'south-east', left: 292.05, top: 181.53 },
];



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
    

    </View>
  );
}
