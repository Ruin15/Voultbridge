import type { BlurViewProps } from 'expo-blur';
import { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { HEADER_HORIZONTAL_UNITS } from '../constants/layout.constants';
import FilterBtn from '../components/buttons/filterBtn/filterBtn';
import FilterDropdown from '../components/FilterDropdown';
import MyLocationBtn from '../components/buttons/myLocationBtn/MyLocationBtn';
import SearchBtn from '../components/buttons/searchBtn/searchBtn';
import WalletBtn from '../components/buttons/walletBtn/WalletBtn';
import SelectVehicle from '../components/dropDowns/vehicleDropdown/selectVehicle';
import Logo from '../components/logoV/Logo';
import StationCard from '../components/Modal/StationCard';
import { useRegisterNavigationBlurTarget } from '../components/navigation/NavigationShell';
import TabScreen from '../components/navigation/TabScreen';
import { useResponsiveUnit } from '../responsiveDesign/responsiveDesign';
import { MOCK_STATIONS } from '../constants/station.constants';
import { useFontsContext } from '../context/FontsContext';
import type { FilterDropdownTriggerBounds } from '../components/FilterDropdown';
import TerrainMap from '@/components/ui/terrain-map/TerrainMap.native';
import useMapCamera, { getDistanceMeters } from '../hooks/useMapCamera';
import useUserLocation from '../components/buttons/myLocationBtn/hooks/useUserLocation';
import { buildSampleStations } from '../dev/sampleStations/helpers/buildSampleStations';
import { USE_SAMPLE_STATIONS } from '../dev/sampleStations/constants/sampleStations.constants';
import type { Station } from '../types/station';



export default function Index() {
  

  const { unit } = useResponsiveUnit();
  const headerOuterInset = unit(HEADER_HORIZONTAL_UNITS.containerInset);
  const headerContentPadding = unit(HEADER_HORIZONTAL_UNITS.contentPadding);
  const headerGutter = headerOuterInset + headerContentPadding;
  const { fontsLoaded } = useFontsContext();
  const mapBlurTarget = useRef<NonNullable<BlurViewProps['blurTarget']>['current']>(null);
  const registerNavigationBlurTarget = useRegisterNavigationBlurTarget();
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null);
  const [queuedStationId, setQueuedStationId] = useState<string | null>(null);
  const [closeRequestKey, setCloseRequestKey] = useState(0);
  const [sampleStations, setSampleStations] = useState<Station[]>([]);
  const mapCamera = useMapCamera();
  const location = useUserLocation();
  const firstFixRef = useRef(false);
  const [filterState, setFilterState] = useState<{
    visible: boolean;
    triggerBounds: FilterDropdownTriggerBounds | null;
  }>({ visible: false, triggerBounds: null });
  const stations = USE_SAMPLE_STATIONS
    ? location.coords
      ? sampleStations
      : []
    : MOCK_STATIONS;
  const selectedStation = stations.find(
    (station) => station.id === selectedStationId,
  );

  const handleStationSelection = useCallback((stationId: string) => {
    if (selectedStationId === stationId) {
      setCloseRequestKey((current) => current + 1);
      return;
    }

    if (selectedStationId !== null) {
      setQueuedStationId(stationId);
      setCloseRequestKey((current) => current + 1);
      return;
    }

    setSelectedStationId(stationId);
  }, [selectedStationId]);

  const handleMapPress = useCallback(() => {
    if (selectedStationId !== null) {
      setCloseRequestKey((current) => current + 1);
    }
  }, [selectedStationId]);

  useEffect(() => {
    if (!location.coords) return;
    if (USE_SAMPLE_STATIONS) {
      if (!firstFixRef.current) {
        setSampleStations(buildSampleStations(location.coords));
        mapCamera.moveToOnce(
          location.coords.latitude,
          location.coords.longitude,
        );
      }
    }
    firstFixRef.current = true;
  }, [location.coords, mapCamera.moveToOnce]);

  const handleStationClose = useCallback(() => {
    const nextStationId = queuedStationId;
    setQueuedStationId(null);
    setCloseRequestKey(0);

    if (nextStationId) {
      setSelectedStationId(nextStationId);
      return;
    }

    setSelectedStationId(null);
  }, [queuedStationId]);

  const handleOpenFilters = useCallback(
    (triggerBounds: FilterDropdownTriggerBounds) =>
      setFilterState({ visible: true, triggerBounds }),
    [],
  );
  const handleFilterClose = useCallback(() => {
    setFilterState((current) => ({ ...current, visible: false }));
  }, []);

  useEffect(() => registerNavigationBlurTarget(mapBlurTarget), [
    mapBlurTarget,
    registerNavigationBlurTarget,
  ]);

  return (
    <TabScreen>
      <View className="bg-[#f5f5f5]" style={{ flex: 1, overflow: 'hidden' }}>
        <TerrainMap
          blurTarget={mapBlurTarget}
          mapRef={mapCamera.mapRef}
          selectedStationId={selectedStationId}
          stations={stations}
          userCoords={location.coords}
          unit={unit}
          onStationPress={handleStationSelection}
          onMapPress={handleMapPress}
        />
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

      
          <FilterBtn
            unit={unit}
            onPress={handleOpenFilters}
          />
        </View>

        <WalletBtn unit={unit} />
        <MyLocationBtn
          unit={unit}
          status={location.status}
          locate={location.locate}
          onLocate={(coords) => {
            if (!location.coords) {
              mapCamera.moveTo(coords.latitude, coords.longitude, 0);
              return;
            }
            const distance = getDistanceMeters(location.coords, coords);
            mapCamera.moveTo(coords.latitude, coords.longitude, distance);
          }}
        />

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
          visible={filterState.visible}
          triggerBounds={filterState.triggerBounds}
          fontsLoaded={fontsLoaded}
          unit={unit}
          onClose={handleFilterClose}
          blurTarget={mapBlurTarget}
        />

      </View>
    </TabScreen>
  );
}
