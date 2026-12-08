import { BlurTargetView, type BlurViewProps } from 'expo-blur';
import { useEffect, useState, type RefObject } from 'react';
import { Platform, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import type { Station, StationCoordinate } from '../../../src/types/station';
import StationIndicatorBtn from '../../../src/components/buttons/stationIndicatorBtn/stationIndicatorBtn';
import UserLocationMarker from '../../../src/components/UserLocationMarker';

type TerrainMapProps = {
  blurTarget: NonNullable<BlurViewProps['blurTarget']>;
  mapRef: RefObject<MapView | null>;
  selectedStationId: string | null;
  stations: Station[];
  userCoords: StationCoordinate | null;
  unit: (value: number) => number;
  onStationPress: (stationId: string) => void;
  onMapPress: () => void;
};

const ANDROID_CUSTOM_MAP_STYLE = [
  { elementType: 'poi', stylers: [{ visibility: 'off' }] },
  { elementType: 'transit', stylers: [{ visibility: 'off' }] },
];

export default function TerrainMap({
  blurTarget,
  mapRef,
  selectedStationId,
  stations,
  userCoords,
  unit,
  onStationPress,
  onMapPress,
}: TerrainMapProps) {
  const [tracksViewChanges, setTracksViewChanges] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setTracksViewChanges(false), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setTracksViewChanges(true);
    const timer = setTimeout(() => setTracksViewChanges(false), 600);
    return () => clearTimeout(timer);
  }, [selectedStationId]);

  return (
    <BlurTargetView ref={blurTarget} style={StyleSheet.absoluteFill}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={
          userCoords
            ? {
                latitude: userCoords.latitude,
                longitude: userCoords.longitude,
                latitudeDelta: 0.08,
                longitudeDelta: 0.08,
              }
            : undefined
        }
        customMapStyle={
          Platform.OS === 'android' ? ANDROID_CUSTOM_MAP_STYLE : undefined
        }
        showsPointsOfInterests={false}
        showsCompass={false}
        toolbarEnabled={false}
        showsMyLocationButton={false}
        showsUserLocation={false}
        rotateEnabled={false}
        pitchEnabled={false}
        onPress={onMapPress}
      >
        {stations.map((station) => (
          <Marker
            key={station.id}
            coordinate={station.coordinate}
            tracksViewChanges={tracksViewChanges}
            anchor={{ x: 0.5, y: 1 }}
            centerOffset={{ x: 0, y: -unit(31) }}
            stopPropagation
            zIndex={station.id === selectedStationId ? 20 : 10}
            onPress={() => onStationPress(station.id)}
          >
            <StationIndicatorBtn
              station={station}
              selected={selectedStationId === station.id}
              unit={unit}
              mapMarker
              onPress={() => undefined}
            />
          </Marker>
        ))}
        {userCoords ? (
          <Marker
            coordinate={userCoords}
            tracksViewChanges
            anchor={{ x: 0.5, y: 0.5 }}
            centerOffset={{ x: 0, y: 0 }}
            zIndex={5}
          >
            <UserLocationMarker unit={unit} />
          </Marker>
        ) : null}
      </MapView>
    </BlurTargetView>
  );
}