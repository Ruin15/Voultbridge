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
import {
  MOCK_STATIONS,
  STATION_TAB_EDGE_INSET,
} from '../constants/station.constants';
import { useFontsContext } from '../context/FontsContext';
import type { FilterDropdownTriggerBounds } from '../components/FilterDropdown';
import TerrainMap from '@/components/ui/terrain-map/TerrainMap.native';
import useMapCamera, { getDistanceMeters } from '../hooks/useMapCamera';
import useStationCardSelection from '../components/Station/shared/hooks/useStationCardSelection';
import useUserLocation from '../components/buttons/myLocationBtn/hooks/useUserLocation';
import { buildSampleStations } from '../dev/sampleStations/helpers/buildSampleStations';
import { USE_SAMPLE_STATIONS } from '../dev/sampleStations/constants/sampleStations.constants';
import type { Station } from '../types/station';
import type { Region } from 'react-native-maps';
import { MY_LOCATION_CENTERED_TOLERANCE_METERS } from '../constants/map.constants';
import type { CarouselRef } from 'react-native-reanimated-carousel';
import StationCarousel from '../components/Station/shared/components/StationCarousel';
import MapScreenHeader from '../components/MapScreenHeader';
import useStationFilters from '../components/Station/shared/filters/hooks/useStationFilters';
import type { Vehicle } from '../components/dropDowns/vehicleDropdown/types/selectVehicle.types';
import useShareStations from '../components/Station/shared/hooks/useShareStations';

export default function Index() {
  const { unit } = useResponsiveUnit();
  const headerOuterInset = unit(STATION_TAB_EDGE_INSET);
  const headerContentPadding = unit(HEADER_HORIZONTAL_UNITS.contentPadding);
  const headerGutter = headerOuterInset + headerContentPadding;
  const { fontsLoaded } = useFontsContext();
  const mapBlurTarget = useRef<NonNullable<BlurViewProps['blurTarget']>['current']>(null);
  const registerNavigationBlurTarget = useRegisterNavigationBlurTarget();
  const [sampleStations, setSampleStations] = useState<Station[]>([]);
  const mapCamera = useMapCamera();
  const location = useUserLocation();
  const firstFixRef = useRef(false);
  const carouselRef = useRef<CarouselRef | null>(null);
  const [locationCentered, setLocationCentered] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
    useEffect(() => { // TEMP
    console.log('TEMP index got vehicle', selectedVehicle?.id ?? null); // TEMP
  }, [selectedVehicle]); // TEMP
  const [filterState, setFilterState] = useState<{
    visible: boolean;
    triggerBounds: FilterDropdownTriggerBounds | null;
  }>({ visible: false, triggerBounds: null });
  // const stations = USE_SAMPLE_STATIONS
  //   ? location.coords
  //     ? sampleStations
  //     : []
  //   : MOCK_STATIONS;
  const stations = USE_SAMPLE_STATIONS
    ? location.coords
      ? sampleStations
      : []
    : MOCK_STATIONS;
  useShareStations(stations);
  const stationFilters = useStationFilters(
    stations,
    selectedVehicle?.connector ?? null,
  );
  const stationSelection = useStationCardSelection(
    stations,
    location.coords,
    mapCamera,
  );
  const {
    selectedStationId,
    closeRequestKey,
    carouselKey,
    referenceCoordinate: stationRowCoordinate,
    requestClose,
    handleStationPress,
    handleStationClose,
    handleActiveStationChange,
  } = stationSelection;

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

  const handleOpenFilters = useCallback(
    (triggerBounds: FilterDropdownTriggerBounds) =>
      setFilterState({ visible: true, triggerBounds }),
    [],
  );
  const handleFilterClose = useCallback(() => {
    setFilterState((current) => ({ ...current, visible: false }));
  }, []);
  const handleMapRegionChangeComplete = useCallback(
    (region: Region) => {
      setLocationCentered(
        location.coords !== null &&
          getDistanceMeters(region, location.coords) <=
            MY_LOCATION_CENTERED_TOLERANCE_METERS,
      );
    },
    [location.coords],
  );

  useEffect(() => registerNavigationBlurTarget(mapBlurTarget), [
    mapBlurTarget,
    registerNavigationBlurTarget,
  ]);

  return (
    <TabScreen>
      <View className="bg-[#f5f5f5]" style={{ 
        flex: 1, 
        overflow: 'hidden',
         }}>
      <TerrainMap
        blurTarget={mapBlurTarget}
        mapRef={mapCamera.mapRef}
        selectedStationId={selectedStationId}
        stations={stationFilters.visibleStations}
        userCoords={location.coords}
        unit={unit}
        onStationPress={handleStationPress}
        onMapPress={requestClose}
        onRegionChangeComplete={handleMapRegionChangeComplete}
      />
        <MapScreenHeader
          unit={unit}
          outerInset={headerOuterInset}
          contentPadding={headerContentPadding}
          gutter={headerGutter}
          fontsLoaded={fontsLoaded}
          mapBlurTarget={mapBlurTarget}
          onOpenFilters={handleOpenFilters}
          onVehicleChange={setSelectedVehicle}
        />
         <WalletBtn unit={unit} blurTarget={mapBlurTarget} />
        <MyLocationBtn
          unit={unit}
          blurTarget={mapBlurTarget}
          status={location.status}
          locate={location.locate}
          centered={locationCentered}
          onZoomIn={() => {
            void mapCamera.zoomInByArea();
          }}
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
            key={carouselKey}
            openedStationId={selectedStationId}
            stations={stations}
            referenceCoordinate={stationRowCoordinate}
            unit={unit}
            fontsLoaded={fontsLoaded}
            carouselRef={carouselRef}
            onActiveStationChange={handleActiveStationChange}
            onCloseRequest={requestClose}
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
          appliedValues={stationFilters.appliedValues}
          onApply={stationFilters.applyFilters}
        />

      </View>
    </TabScreen>
  );
}
