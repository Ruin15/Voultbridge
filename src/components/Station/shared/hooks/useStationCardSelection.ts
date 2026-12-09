import { useCallback, useRef, useState } from 'react';
import type { Camera } from 'react-native-maps';
import type { Station, StationCoordinate } from '../../../../types/station';
import useMapCamera, { getDistanceMeters } from '../../../../hooks/useMapCamera';

type MapCamera = ReturnType<typeof useMapCamera>;

export default function useStationCardSelection(
  stations: Station[],
  userCoordinate: StationCoordinate | null,
  mapCamera: MapCamera,
) {
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null);
  const [closeRequestKey, setCloseRequestKey] = useState(0);
  const closingRef = useRef(false);
  const openingRef = useRef(false);
  const queuedStationIdRef = useRef<string | null>(null);
  const cameraBeforeOpenRef = useRef<Camera | null>(null);
  const referenceCoordinate =
    userCoordinate ?? cameraBeforeOpenRef.current?.center ?? null;

  const requestClose = useCallback(() => {
    if (selectedStationId === null || closingRef.current) return;
    closingRef.current = true;
    setCloseRequestKey((current) => current + 1);
    if (userCoordinate) {
      mapCamera.moveTo(
        userCoordinate.latitude,
        userCoordinate.longitude,
        0,
      );
    } else if (cameraBeforeOpenRef.current) {
      mapCamera.restoreCamera(cameraBeforeOpenRef.current);
    }
  }, [mapCamera.moveTo, mapCamera.restoreCamera, selectedStationId, userCoordinate]);

  const handleStationPress = useCallback(
    async (stationId: string) => {
      if (closingRef.current) {
        if (stationId !== selectedStationId) {
          queuedStationIdRef.current = stationId;
        }
        return;
      }
      if (openingRef.current) {
        queuedStationIdRef.current = stationId;
        return;
      }
      if (selectedStationId === stationId) {
        requestClose();
        return;
      }
      if (selectedStationId !== null) {
        queuedStationIdRef.current = stationId;
        requestClose();
        return;
      }

      openingRef.current = true;
      try {
        cameraBeforeOpenRef.current = await mapCamera.getCamera();
        const nextStationId = queuedStationIdRef.current ?? stationId;
        setSelectedStationId(nextStationId);
      } finally {
        queuedStationIdRef.current = null;
        openingRef.current = false;
      }
    },
    [mapCamera.getCamera, requestClose, selectedStationId],
  );

  const handleStationClose = useCallback(() => {
    closingRef.current = false;
    setCloseRequestKey(0);
    const queuedStationId = queuedStationIdRef.current;
    queuedStationIdRef.current = null;
    const queuedStation = stations.find(
      (station) => station.id === queuedStationId,
    );
    if (queuedStation) {
      setSelectedStationId(queuedStation.id);
      const distance = userCoordinate
        ? getDistanceMeters(userCoordinate, queuedStation.coordinate)
        : 0;
      mapCamera.moveTo(
        queuedStation.coordinate.latitude,
        queuedStation.coordinate.longitude,
        distance,
      );
      return;
    }
    setSelectedStationId(null);
    cameraBeforeOpenRef.current = null;
  }, [mapCamera.moveTo, stations, userCoordinate]);

  const handleActiveStationChange = useCallback(
    (stationId: string) => {
      setSelectedStationId(stationId);
      const station = stations.find((item) => item.id === stationId);
      if (!station) return;
      const distance = userCoordinate
        ? getDistanceMeters(userCoordinate, station.coordinate)
        : 0;
      mapCamera.moveTo(
        station.coordinate.latitude,
        station.coordinate.longitude,
        distance,
      );
    },
    [mapCamera.moveTo, stations, userCoordinate],
  );

  return {
    selectedStationId,
    closeRequestKey,
    referenceCoordinate,
    requestClose,
    handleStationPress,
    handleStationClose,
    handleActiveStationChange,
  };
}
