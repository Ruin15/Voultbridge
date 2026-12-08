import { useCallback, useRef } from 'react';
import MapView, { type Camera } from 'react-native-maps';

const TRAVEL_MIN_MS = 600;
const TRAVEL_MAX_MS = 1600;
const DISTANCE_MIN_METERS = 100;
const DISTANCE_MAX_METERS = 5000;

export function getCameraTravelDuration(distanceMeters: number) {
  const clamped = Math.min(
    DISTANCE_MAX_METERS,
    Math.max(DISTANCE_MIN_METERS, distanceMeters),
  );
  const ratio =
    (clamped - DISTANCE_MIN_METERS) /
    (DISTANCE_MAX_METERS - DISTANCE_MIN_METERS);
  return TRAVEL_MIN_MS + ratio * (TRAVEL_MAX_MS - TRAVEL_MIN_MS);
}

export function getDistanceMeters(
  first: { latitude: number; longitude: number },
  second: { latitude: number; longitude: number },
) {
  const earthRadius = 6371000;
  const latitudeDelta =
    ((second.latitude - first.latitude) * Math.PI) / 180;
  const longitudeDelta =
    ((second.longitude - first.longitude) * Math.PI) / 180;
  const latitudeOne = (first.latitude * Math.PI) / 180;
  const latitudeTwo = (second.latitude * Math.PI) / 180;
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(latitudeOne) *
      Math.cos(latitudeTwo) *
      Math.sin(longitudeDelta / 2) ** 2;
  return 2 * earthRadius * Math.asin(Math.sqrt(haversine));
}

export default function useMapCamera() {
  const mapRef = useRef<MapView>(null);

  const moveTo = useCallback((
    latitude: number,
    longitude: number,
    distanceMeters = 0,
  ) => {
    mapRef.current?.animateCamera(
      { center: { latitude, longitude } },
      { duration: getCameraTravelDuration(distanceMeters) },
    );
  }, []);

  const moveToOnce = useCallback((latitude: number, longitude: number) => {
    mapRef.current?.animateToRegion(
      {
        latitude,
        longitude,
        latitudeDelta: 0.08,
        longitudeDelta: 0.08,
      },
      0,
    );
  }, []);

  const getCamera = useCallback(async (): Promise<Camera | null> => {
    if (!mapRef.current) return null;
    return mapRef.current.getCamera();
  }, []);

  const restoreCamera = useCallback((camera: Camera) => {
    mapRef.current?.animateCamera(
      {
        center: camera.center,
        zoom: camera.zoom,
        heading: camera.heading,
        pitch: camera.pitch,
      },
      { duration: getCameraTravelDuration(600) },
    );
  }, []);

  return { mapRef, moveTo, moveToOnce, getCamera, restoreCamera };
}
