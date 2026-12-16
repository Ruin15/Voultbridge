import { useCallback, useRef } from 'react';
import MapView, { type Camera } from 'react-native-maps';
import {
  MY_LOCATION_MAX_ZOOM,
  MY_LOCATION_MIN_ALTITUDE_METERS,
  MY_LOCATION_ZOOM_IN_RATIO,
} from '../constants/map.constants';

const TRAVEL_MIN_MS = 600;
const TRAVEL_MAX_MS = 1600;
const DISTANCE_MIN_METERS = 100;
const DISTANCE_MAX_METERS = 5000;
const CAMERA_ZOOM_DURATION_MS = 420;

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

    const moveToStation = useCallback(
    async (
      latitude: number,
      longitude: number,
      distanceMeters = 0,
      upwardOffset = 0,
    ) => {
      const map = mapRef.current;
      if (!map) return;
      const camera = await map.getCamera();
      const metersPerDp =
        camera.zoom !== undefined
          ? (156543.03392 * Math.cos((latitude * Math.PI) / 180)) /
            2 ** camera.zoom
          : 0;
      const latitudeShift = (upwardOffset * metersPerDp) / 111320;
      map.animateCamera(
        { center: { latitude: latitude - latitudeShift, longitude } },
        { duration: getCameraTravelDuration(distanceMeters) },
      );
    },
    [],
  );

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

  const zoomInByArea = useCallback(async () => {
    const camera = await getCamera();
    if (!camera) return;

    const scale = Math.sqrt(1 - MY_LOCATION_ZOOM_IN_RATIO);
    if (camera.altitude !== undefined) {
      mapRef.current?.animateCamera(
        {
          ...camera,
          altitude: Math.max(
            MY_LOCATION_MIN_ALTITUDE_METERS,
            camera.altitude * scale,
          ),
        },
        { duration: CAMERA_ZOOM_DURATION_MS },
      );
      return;
    }
    if (camera.zoom !== undefined) {
      const zoomStep = Math.log2(1 / scale);
      mapRef.current?.animateCamera(
        { ...camera, zoom: Math.min(MY_LOCATION_MAX_ZOOM, camera.zoom + zoomStep) },
        { duration: CAMERA_ZOOM_DURATION_MS },
      );
      return;
    }
    throw new Error('The map camera exposes neither altitude nor zoom.');
  }, [getCamera, mapRef]);

  return {
    mapRef,
    moveTo,
    moveToStation,
    moveToOnce,
    getCamera,
    restoreCamera,
    zoomInByArea,
  };
}
