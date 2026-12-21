import { useCallback, useEffect, useRef, useState } from 'react';
import { readSharedStationById as readStationById } from '../../../services/sharedStations';
import { mapStationToDetailsViewModel } from '../helpers/stationDetails.helpers';
import type { StationDetailsViewModel } from '../types/stationDetails.types';

export default function useStationDetails(id: string) {
  const [result, setResult] = useState<{
    id: string;
    data: StationDetailsViewModel | null;
    error: Error | null;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const requestId = useRef(0);

  const refetch = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    setResult(null);
    setIsLoading(true);

    try {
      const station = await readStationById(id);

      if (currentRequestId === requestId.current) {
        setResult({
          id,
          data: mapStationToDetailsViewModel(station),
          error: null,
        });
      }
    } catch (cause) {
      if (currentRequestId === requestId.current) {
        setResult({
          id,
          data: null,
          error:
            cause instanceof Error
              ? cause
              : new Error('Unable to load station details.'),
        });
      }
    } finally {
      if (currentRequestId === requestId.current) {
        setIsLoading(false);
      }
    }
  }, [id]);

  useEffect(() => {
    const currentRequestId = ++requestId.current;
    let active = true;

    readStationById(id)
      .then((station) => {
        if (active && currentRequestId === requestId.current) {
          setResult({
            id,
            data: mapStationToDetailsViewModel(station),
            error: null,
          });
        }
      })
      .catch((cause: unknown) => {
        if (active && currentRequestId === requestId.current) {
          setResult({
            id,
            data: null,
            error:
              cause instanceof Error
                ? cause
                : new Error('Unable to load station details.'),
          });
        }
      })
      .finally(() => {
        if (active && currentRequestId === requestId.current) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
      requestId.current += 1;
    };
  }, [id]);

  return {
    data: result?.id === id ? result.data : null,
    isLoading: isLoading || result?.id !== id,
    error: result?.id === id ? result.error : null,
    refetch,
  };
}
