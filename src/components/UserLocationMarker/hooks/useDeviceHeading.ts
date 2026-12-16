import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { HEADING_MIN_CHANGE_DEGREES } from '../constants/userLocationMarker.constants';
import { getAngleDifference } from '../helpers/getAngleDifference';

export default function useDeviceHeading(enabled: boolean): number | null {
  const [heading, setHeading] = useState<number | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let subscription: Location.LocationSubscription | null = null;

    const handleHeading = (value: Location.LocationHeadingObject) => {
      const next =
        value.trueHeading >= 0 ? value.trueHeading : value.magHeading;
      setHeading((previous) =>
        previous !== null &&
        getAngleDifference(previous, next) < HEADING_MIN_CHANGE_DEGREES
          ? previous
          : next,
      );
    };

    const subscribe = async () => {
      const permission = await Location.getForegroundPermissionsAsync();
      if (!permission.granted || cancelled) return;
      const created = await Location.watchHeadingAsync(handleHeading);
      if (cancelled) created.remove();
      else subscription = created;
    };
    void subscribe();

    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, [enabled]);

  return heading;
}