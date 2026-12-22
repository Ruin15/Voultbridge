import { useEffect } from 'react';
import { setSharedStations } from '../../../../services/sharedStations';
import type { Station } from '../../../../types/station';

export default function useShareStations(stations: Station[]) {
  useEffect(() => {
    setSharedStations(stations);
  }, [stations]);
}