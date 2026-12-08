import type { BlurViewProps } from 'expo-blur';
import { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { HEADER_HORIZONTAL_UNITS } from '../constants/layout.constants';
import FilterDropdown from '../components/FilterDropdown';
import MyLocationBtn from '../components/buttons/myLocationBtn/MyLocationBtn';
import WalletBtn from '../components/buttons/walletBtn/WalletBtn';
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
import type { CarouselRef } from 'react-native-reanimated-carousel';
import type { Camera } from 'react-native-maps';
import StationCarousel from '../components/Station/shared/components/StationCarousel';
import { getNearbyStations } from '../components/Station/shared/helpers/getNearbyStations';
import MapScreenHeader from '../components/MapScreenHeader';
export default function Index() {
  const { unit } = useResponsiveUnit();
  const headerOuterInset = unit(HEADER_HORIZONTAL_UNITS.containerInset);
  const headerContentPadding = unit(HEADER_HORIZONTAL_UNITS.contentPadding);
  const headerGutter = headerOuterInset + headerContentPadding;
  const { fontsLoaded } = useFontsContext();
  const mapBlurTarget = useRef<NonNullable<BlurViewProps['blurTarget']>['current']>(null);
  const registerNavigationBlurTarget = useRegisterNavigationBlurTarget();
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null);
  const [closeRequestKey, setCloseRequestKey] = useState(0);
  const [sampleStations, setSampleStations] = useState<Station[]>([]);
  const mapCamera = useMapCamera();
  const location = useUserLocation();
  const firstFixRef = useRef(false);
  const carouselRef = useRef<CarouselRef | null>(null);
  const cameraBeforeOpenRef = useRef<Camera | null>(null);
  const [filterState, setFilterState] = useState<{
    visible: boolean;
    triggerBounds: FilterDropdownTriggerBounds | null;
  }>({ visible: false, triggerBounds: null });
  const stations = USE_SAMPLE_STATIONS
    ? location.coords
      ? sampleStations
      : []
    : MOCK_STATIONS;
  const handleCloseRequest = useCallback(() => {
    if (location.coords) {
      mapCamera.moveTo(
        location.coords.latitude,
        location.coords.longitude,
        0,
      );
      return;
    }
    if (cameraBeforeOpenRef.current) {
      mapCamera.restoreCamera(cameraBeforeOpenRef.current);
    }
  }, [location.coords, mapCamera]);

  const handleStationSelection = useCallback((stationId: string) => {
    if (selectedStationId === stationId) {
      handleCloseRequest();
      setCloseRequestKey((current) => current + 1);
      return;
    }

    if (selectedStationId !== null) {
      const nearby = getNearbyStations(selectedStationId, stations);
      const index = nearby.findIndex((station) => station.id === stationId);
      if (index >= 0) carouselRef.current?.scrollTo({ index });
      return;
    }

    void mapCamera.getCamera().then((camera) => {
      cameraBeforeOpenRef.current = camera;
    });
    setSelectedStationId(stationId);
  }, [selectedStationId, stations, mapCamera, handleCloseRequest]);

  const handleMapPress = useCallback(() => {
    if (selectedStationId !== null) {
      handleCloseRequest();
      setCloseRequestKey((current) => current + 1);
    }
  }, [selectedStationId, handleCloseRequest]);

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
    setCloseRequestKey(0);
    setSelectedStationId(null);
  }, []);

  const handleActiveStationChange = useCallback((stationId: string) => {
    setSelectedStationId(stationId);
    const station = stations.find((item) => item.id === stationId);
    if (!station || !location.coords) return;
    const distance = getDistanceMeters(location.coords, station.coordinate);
    mapCamera.moveTo(
      station.coordinate.latitude,
      station.coordinate.longitude,
      distance,
    );
  }, [location.coords, mapCamera, stations]);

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
        <MapScreenHeader
          unit={unit}
          outerInset={headerOuterInset}
          contentPadding={headerContentPadding}
          gutter={headerGutter}
          fontsLoaded={fontsLoaded}
          mapBlurTarget={mapBlurTarget}
          onOpenFilters={handleOpenFilters}
        />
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

        {selectedStationId ? (
          <StationCarousel
            openedStationId={selectedStationId}
            stations={stations}
            unit={unit}
            fontsLoaded={fontsLoaded}
            carouselRef={carouselRef}
            onActiveStationChange={handleActiveStationChange}
            onCloseRequest={handleCloseRequest}
            onClose={handleStationClose}
            onStartCharging={() => undefined}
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
