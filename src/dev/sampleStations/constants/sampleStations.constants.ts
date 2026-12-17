// TEMPORARY SAMPLE DATA: delete this folder when real station data exists.

export const USE_SAMPLE_STATIONS = true;
export const SAMPLE_STATION_OFFSETS = [
  { id: 'sample-north', name: 'Sample North', north: 650, east: 80, status: 'active' as const, slots: [2, 2], openingHours: { is24Hours: true } },
  { id: 'sample-east', name: 'Sample East', north: 180, east: 900, status: 'active' as const, slots: [1, 1], openingHours: { opensAt: '06:00', closesAt: '18:00' } },
  { id: 'sample-south', name: 'Sample South', north: -700, east: 240, status: 'active' as const, slots: [0, 0], openingHours: { opensAt: '08:00', closesAt: '20:00' } },
  { id: 'sample-west', name: 'Sample West', north: -120, east: -850, status: 'offline' as const, slots: [0, 0], openingHours: { is24Hours: true } },
  { id: 'sample-maintenance', name: 'Sample Maintenance', north: 1100, east: -350, status: 'maintenance' as const, slots: [0, 0], openingHours: { is24Hours: true } },
  { id: 'sample-near', name: 'Sample Near', north: 300, east: 350, status: 'active' as const, slots: [2, 0, 1], openingHours: { opensAt: '20:00', closesAt: '06:00' }},
] as const;

export const SAMPLE_STATION_CHARGER_IMAGES = {
  none: undefined,
  one: ['/assets/voltbridge/station-photo-1.png'],
  several: ['/assets/voltbridge/station-photo-1.png', '/assets/voltbridge/station-photo-2.png'],
} as const;
