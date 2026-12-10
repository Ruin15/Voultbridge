// TEMPORARY SAMPLE DATA: delete this folder when real station data exists.
import type { Station } from '../../../types/station';

export const USE_SAMPLE_STATIONS = true;
export const SAMPLE_STATION_OFFSETS = [
  { id: 'sample-north', name: 'Sample North', north: 650, east: 80, status: 'active' as const, slots: [2, 2] },
  { id: 'sample-east', name: 'Sample East', north: 180, east: 900, status: 'active' as const, slots: [1, 1] },
  { id: 'sample-south', name: 'Sample South', north: -700, east: 240, status: 'active' as const, slots: [0, 0] },
  { id: 'sample-west', name: 'Sample West', north: -120, east: -850, status: 'offline' as const, slots: [0, 0] },
  { id: 'sample-maintenance', name: 'Sample Maintenance', north: 1100, east: -350, status: 'maintenance' as const, slots: [0, 0] },
  { id: 'sample-near', name: 'Sample Near', north: 300, east: 350, status: 'active' as const, slots: [2, 0, 1] },
] as const;

export const SAMPLE_STATION_CHARGER_IMAGES = {
  none: undefined,
  one: ['/assets/voltbridge/station-photo-1.png'],
  several: ['/assets/voltbridge/station-photo-1.png', '/assets/voltbridge/station-photo-2.png'],
} as const;
