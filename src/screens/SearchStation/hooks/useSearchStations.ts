import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FilterDropdownValues } from '../../../components/FilterDropdown/types/filterDropdown.types';
import { readSharedStations as readStations } from '../../../services/sharedStations';
import type { Station } from '../../../types/station';
import {
  DEFAULT_SEARCH_FILTERS,
  DEFAULT_SEARCH_QUERY,
} from '../constants/searchStation.constants';
import {
  filterSearchStations,
  mapStationToSearchViewModel,
} from '../helpers/searchStations.helpers';

export default function useSearchStations(
  query = DEFAULT_SEARCH_QUERY,
  filters: FilterDropdownValues = DEFAULT_SEARCH_FILTERS,
) {
  const [stations, setStations] = useState<Station[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const requestId = useRef(0);

  const refetch = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    setIsLoading(true);
    setError(null);

    try {
      const result = await readStations();
      if (currentRequestId === requestId.current) {
        setStations(result);
      }
    } catch (cause) {
      if (currentRequestId === requestId.current) {
        setError(
          cause instanceof Error
            ? cause
            : new Error('Unable to load stations.'),
        );
      }
    } finally {
      if (currentRequestId === requestId.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const currentRequestId = ++requestId.current;
    let active = true;

    readStations()
      .then((result) => {
        if (active && currentRequestId === requestId.current) {
          setStations(result);
        }
      })
      .catch((cause: unknown) => {
        if (active && currentRequestId === requestId.current) {
          setError(
            cause instanceof Error
              ? cause
              : new Error('Unable to load stations.'),
          );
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
  }, []);

  const data = useMemo(
    () =>
      filterSearchStations(
        stations.map(mapStationToSearchViewModel),
        query,
        filters,
      ),
    [filters, query, stations],
  );

  return { data, isLoading, error, refetch };
}
