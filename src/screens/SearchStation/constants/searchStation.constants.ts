import type { FilterDropdownValues } from '../../../components/FilterDropdown/types/filterDropdown.types';

export const DEFAULT_SEARCH_QUERY = '';

export const DEFAULT_SEARCH_FILTERS: FilterDropdownValues = {
  selectedConnectors: [],
  selectedAmenities: [],
  openedOnly: false,
  availableOnly: false,
};

export const SEARCH_STATION_LAYOUT = {
  pageInset: 16,
  sectionGap: 12,
  cardGap: 8,
  cardPadding: 12,
  cardRadius: 12,
  inputHeight: 42,
  filterButtonSize: 40,
  metricGap: 8,
  headerHeight: 187,
  scrollDirectionThreshold: 8,
  topRevealThreshold: 2,
  headerAnimationDurationMs: 180,
} as const;

export const SEARCH_STATION_COLORS = {
  background: '#ffffff',
  text: '#323a3f',
  mutedText: 'rgba(50,58,63,0.55)',
  border: 'rgba(50,58,63,0.12)',
  divider: 'rgba(50,58,63,0.12)',
  accent: '#0076b8',
} as const;
