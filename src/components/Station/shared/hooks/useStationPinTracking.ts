import { useCallback, useEffect, useRef, useState } from 'react';
import { STATION_PIN_TRACKING_DURATION_MS } from '../constants/stationCarousel.constants';
import type { Station } from '../../../../types/station';

export default function useStationPinTracking(
  stations: Station[],
  scaledPinId: string | null,
) {
  const [trackedStationIds, setTrackedStationIds] = useState(
    () => new Set(stations.map((station) => station.id)),
  );
  const trackingTimersRef = useRef(
    new Map<string, ReturnType<typeof setTimeout>>(),
  );
  const previousScaledPinIdRef = useRef<string | null>(null);

  const trackStationIds = useCallback((stationIds: string[]) => {
    setTrackedStationIds((current) => new Set([...current, ...stationIds]));
    stationIds.forEach((stationId) => {
      const previousTimer = trackingTimersRef.current.get(stationId);
      if (previousTimer) clearTimeout(previousTimer);
      const timer = setTimeout(() => {
        setTrackedStationIds((current) => {
          const next = new Set(current);
          next.delete(stationId);
          return next;
        });
        trackingTimersRef.current.delete(stationId);
      }, STATION_PIN_TRACKING_DURATION_MS);
      trackingTimersRef.current.set(stationId, timer);
    });
  }, []);

  useEffect(() => {
    trackStationIds(stations.map((station) => station.id));
  }, [stations, trackStationIds]);

  useEffect(() => {
    const previousId = previousScaledPinIdRef.current;
    previousScaledPinIdRef.current = scaledPinId;
    const changedIds = [previousId, scaledPinId].filter(
      (stationId): stationId is string => stationId !== null,
    );
    trackStationIds(changedIds);
  }, [scaledPinId, trackStationIds]);

  useEffect(
    () => () => trackingTimersRef.current.forEach(clearTimeout),
    [],
  );

  return trackedStationIds;
}
