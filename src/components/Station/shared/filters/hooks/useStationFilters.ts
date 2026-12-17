import { useCallback, useMemo, useState, useEffect } from 'react';
import type { Station } from '../../../../../types/station';
import type { FilterDropdownValues } from '../../../../FilterDropdown/types/filterDropdown.types';
import { EMPTY_APPLIED_FILTER_VALUES } from '../constants/stationFilter.constants';
import { filterStations } from '../helpers/filterStations';
import { resolveStationFilterCriteria } from '../helpers/resolveStationFilterCriteria';
import { getPinLabel } from '../../../../../utils/station'; // TEMP
export default function useStationFilters(
  stations: Station[],
  vehicleConnector: string | null,
) {
    
  const [appliedValues, setAppliedValues] = useState<FilterDropdownValues>(
    EMPTY_APPLIED_FILTER_VALUES,
  );
  const [evaluatedAt, setEvaluatedAt] = useState(() => new Date());

  const applyFilters = useCallback((values: FilterDropdownValues) => {
    setAppliedValues(values);
    setEvaluatedAt(new Date());
  }, []);

  

  const visibleStations = useMemo(
    () =>
      filterStations(
        stations,
        resolveStationFilterCriteria(appliedValues, vehicleConnector),
        evaluatedAt,
      ),
    [appliedValues, evaluatedAt, stations, vehicleConnector],
  );

    useEffect(() => { // TEMP
    console.log('TEMP visible', visibleStations.map((s) => `${s.id}:${getPinLabel(s)}`).join(' ')); // TEMP
  }, [visibleStations]); // TEMP

  return { appliedValues, applyFilters, visibleStations };
}