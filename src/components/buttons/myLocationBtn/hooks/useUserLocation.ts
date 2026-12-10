import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import * as ExpoLocation from 'expo-location';
import { useIsFocused } from 'expo-router';
import * as Linking from 'expo-linking';
import type { LocationCoordinates, UserLocationStatus } from '../types/myLocationBtn.types';

type LocationCallback = (coords: LocationCoordinates) => void;

export default function useUserLocation() {
  const [status, setStatus] = useState<UserLocationStatus>('idle');
  const [coords, setCoords] = useState<LocationCoordinates | null>(null);
  const [timestamp, setTimestamp] = useState(0);
  const isFocused = useIsFocused();
  const subscriptionRef = useRef<ExpoLocation.LocationSubscription | null>(null);
  const locatingRef = useRef(false);
  const requestedRef = useRef(false);

  const publish = useCallback((location: ExpoLocation.LocationObject) => {
    const next = {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };
    setCoords(next);
    setTimestamp(location.timestamp);
  }, []);

  const stopWatching = useCallback(() => {
    subscriptionRef.current?.remove();
    subscriptionRef.current = null;
  }, []);

  const startWatching = useCallback(async () => {
    stopWatching();
    subscriptionRef.current = await ExpoLocation.watchPositionAsync(
      {
        accuracy: ExpoLocation.Accuracy.Balanced,
        timeInterval: 10000,
        distanceInterval: 10,
      },
      publish,
    );
  }, [publish, stopWatching]);

  const locate = useCallback(async (onLocated?: LocationCallback) => {
    if (locatingRef.current) return;
    locatingRef.current = true;
    setStatus('locating');
    try {
      let permission =
        await ExpoLocation.getForegroundPermissionsAsync();
      if (!permission.granted) {
        permission =
          await ExpoLocation.requestForegroundPermissionsAsync();
      }
      if (!permission.granted) {
        setStatus('denied');
        if (!permission.canAskAgain) {
          await Linking.openSettings();
        }
        return;
      }

      const lastKnown =
        await ExpoLocation.getLastKnownPositionAsync();
      if (lastKnown) {
        publish(lastKnown);
        onLocated?.({
          latitude: lastKnown.coords.latitude,
          longitude: lastKnown.coords.longitude,
        });
      }
      const fresh =
        await ExpoLocation.getCurrentPositionAsync({
          accuracy: ExpoLocation.Accuracy.Balanced,
        });
      publish(fresh);
      setStatus('located');
      onLocated?.({
        latitude: fresh.coords.latitude,
        longitude: fresh.coords.longitude,
      });
      await startWatching();
    } catch {
      setStatus('error');
    } finally {
      locatingRef.current = false;
    }
  }, [publish, startWatching]);

  useEffect(() => {
    if (!isFocused || requestedRef.current) return;
    requestedRef.current = true;
    void locate();
  }, [isFocused, locate]);

  useEffect(() => {
    const handleAppState = (next: AppStateStatus) => {
      if (next === 'active' && isFocused && status === 'located') {
        void startWatching();
      } else {
        stopWatching();
      }
    };
    const subscription = AppState.addEventListener('change', handleAppState);
    return () => {
      subscription.remove();
      stopWatching();
    };
  }, [isFocused, startWatching, status, stopWatching]);

  return { status, coords, timestamp, locate };
}
