import { useCallback, useEffect, useRef, useState } from 'react';
import type { FilterDropdownValues } from '../types/filterDropdown.types';

const EMPTY_FILTER_VALUES: FilterDropdownValues = {
  selectedConnectors: [],
  selectedAmenities: [],
  openedOnly: false,
  availableOnly: false,
};

function copyFilterValues(values: FilterDropdownValues) {
  return {
    selectedConnectors: [...values.selectedConnectors],
    selectedAmenities: [...values.selectedAmenities],
    openedOnly: values.openedOnly,
    availableOnly: values.availableOnly,
  };
}

type FilterOptionKey = 'selectedConnectors' | 'selectedAmenities';

export default function useFilterDropdownValues(
  visible: boolean,
  appliedValues: FilterDropdownValues | undefined,
  onApply: ((values: FilterDropdownValues) => void) | undefined,
) {
  const [internalAppliedValues, setInternalAppliedValues] =
    useState(EMPTY_FILTER_VALUES);
  const currentAppliedValues = appliedValues ?? internalAppliedValues;
  const [draftValues, setDraftValues] = useState(() =>
    copyFilterValues(currentAppliedValues),
  );
  const wasVisible = useRef(false);

  useEffect(() => {
    if (visible && !wasVisible.current) {
      setDraftValues(copyFilterValues(currentAppliedValues));
    }
    wasVisible.current = visible;
  }, [currentAppliedValues, visible]);

  const toggleOption = useCallback(
    (optionId: string, key: FilterOptionKey) => {
      setDraftValues((current) => {
        const selectedOptions = current[key];
        return {
          ...current,
          [key]: selectedOptions.includes(optionId)
            ? selectedOptions.filter((value) => value !== optionId)
            : [...selectedOptions, optionId],
        };
      });
    },
    [],
  );

  const applyChanges = useCallback(() => {
    const values = copyFilterValues(draftValues);
    if (appliedValues === undefined) setInternalAppliedValues(values);
    onApply?.(copyFilterValues(values));
  }, [appliedValues, draftValues, onApply]);

   const clearAndApply = useCallback(() => {
    setDraftValues(copyFilterValues(EMPTY_FILTER_VALUES));
    if (appliedValues === undefined) {
      setInternalAppliedValues(copyFilterValues(EMPTY_FILTER_VALUES));
    }
    onApply?.(copyFilterValues(EMPTY_FILTER_VALUES));
  }, [appliedValues, onApply]);

  const setOpenedOnly = useCallback((openedOnly: boolean) => {
    setDraftValues((current) => ({ ...current, openedOnly }));
  }, []);

  const setAvailableOnly = useCallback((availableOnly: boolean) => {
    setDraftValues((current) => ({ ...current, availableOnly }));
  }, []);

  return {
    draftValues,
    toggleOption,
    applyChanges,
    clearAndApply,
    setOpenedOnly,
    setAvailableOnly,
  };
}
