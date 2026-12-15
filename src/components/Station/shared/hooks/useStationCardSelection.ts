import { useCallback, useRef, useState } from 'react';
import type { Camera } from 'react-native-maps';
import type { Station, StationCoordinate } from '../../../../types/station';
import useMapCamera, { getDistanceMeters } from '../../../../hooks/useMapCamera';
import useStationFocusOffset from './useStationFocusOffset';

type MapCamera = ReturnType<typeof useMapCamera>;

export default function useStationCardSelection(
  stations: Station[],
  userCoordinate: StationCoordinate | null,
  mapCamera: MapCamera,
) {
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null);
  const [closeRequestKey, setCloseRequestKey] = useState(0);
  const [carouselKey, setCarouselKey] = useState(0);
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

    const focusOffset = useStationFocusOffset();
  const focusStation = useCallback(
    (station: Station) => {
      const distance = userCoordinate
        ? getDistanceMeters(userCoordinate, station.coordinate)
        : 0;
      void mapCamera.moveToStation(
        station.coordinate.latitude,
        station.coordinate.longitude,
        distance,
        focusOffset,
      );
    },
    [focusOffset, mapCamera.moveToStation, userCoordinate],
  );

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
        const tapAt = Date.now(); // TEMP
        cameraBeforeOpenRef.current = await mapCamera.getCamera();
        console.log('TEMP 1 getCamera ms', Date.now() - tapAt); // TEMP
        const nextStationId = queuedStationIdRef.current ?? stationId;
        setSelectedStationId(nextStationId);
        console.log('TEMP 2 selected at', Date.now()); // TEMP
        const openedStation = stations.find((item) => item.id === nextStationId);
        if (openedStation) focusStation(openedStation);
      } finally {
        queuedStationIdRef.current = null;
        openingRef.current = false;
      }
    },
        [focusStation, mapCamera.getCamera, requestClose, selectedStationId, stations],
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
      setCarouselKey((current) => current + 1);
      setSelectedStationId(queuedStation.id);
      focusStation(queuedStation);
      return;
    }
    setSelectedStationId(null);
    cameraBeforeOpenRef.current = null;
  }, [focusStation, stations]);

   const handleActiveStationChange = useCallback(
    (stationId: string) => {
      setSelectedStationId(stationId);
      const station = stations.find((item) => item.id === stationId);
      if (station) focusStation(station);
    },
    [focusStation, stations],
  );

  return {
    selectedStationId,
    closeRequestKey,
    carouselKey,
    referenceCoordinate,
    requestClose,
    handleStationPress,
    handleStationClose,
    handleActiveStationChange,
  };
}
