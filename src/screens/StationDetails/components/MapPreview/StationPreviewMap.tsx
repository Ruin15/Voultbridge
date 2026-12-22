import { useMemo } from 'react';
import { Platform, StyleSheet } from 'react-native';
import MapView, { Marker, UrlTile } from 'react-native-maps';
import StationIndicatorBtn from '@/src/components/buttons/stationIndicatorBtn/stationIndicatorBtn';
import { getStationPinKey } from '@/src/components/Station/shared/helpers/getStationPinKey';
import useStationPinTracking from '@/src/components/Station/shared/hooks/useStationPinTracking';
import type { Station } from '@/src/types/station';
import {
  ANDROID_CUSTOM_MAP_STYLE,
  MAPBOX_STREETS_TILE_URL,
  MAPBOX_TILE_MAX_ZOOM,
  MAPBOX_TILE_SIZE,
} from '@/components/ui/terrain-map/terrainMap.constants';
import { STATION_PREVIEW_MAP_DELTA } from '../../constants/stationDetails.constants';

type StationPreviewMapProps = {
  station: Station;
  unit: (value: number) => number;
};

export default function StationPreviewMap({
  station,
  unit,
}: StationPreviewMapProps) {
  const stations = useMemo(() => [station], [station]);
  const trackedStationIds = useStationPinTracking(stations, null);

  return (
    <MapView
      style={StyleSheet.absoluteFill}
      initialRegion={{
        latitude: station.coordinate.latitude,
        longitude: station.coordinate.longitude,
        latitudeDelta: STATION_PREVIEW_MAP_DELTA,
        longitudeDelta: STATION_PREVIEW_MAP_DELTA,
      }}
      customMapStyle={
        Platform.OS === 'android' ? ANDROID_CUSTOM_MAP_STYLE : undefined
      }
      mapType={MAPBOX_STREETS_TILE_URL ? 'none' : 'standard'}
      scrollEnabled={false}
      zoomEnabled={false}
      rotateEnabled={false}
      pitchEnabled={false}
      showsCompass={false}
      toolbarEnabled={false}
      showsMyLocationButton={false}
      showsUserLocation={false}
      moveOnMarkerPress={false}
    >
      {MAPBOX_STREETS_TILE_URL ? (
        <UrlTile
          urlTemplate={MAPBOX_STREETS_TILE_URL}
          maximumZ={MAPBOX_TILE_MAX_ZOOM}
          tileSize={MAPBOX_TILE_SIZE}
          shouldReplaceMapContent
        />
      ) : null}
      <Marker
        key={getStationPinKey(station, false)}
        coordinate={station.coordinate}
        tracksViewChanges={trackedStationIds.has(station.id)}
        anchor={{ x: 0.5, y: 1 }}
        centerOffset={{ x: 0, y: -unit(31) }}
        stopPropagation
      >
        <StationIndicatorBtn
        station={station}
        selected={false}
        variant="location"
        unit={unit}
        mapMarker
        onPress={() => undefined}
        />
      </Marker>
    </MapView>
  );
}