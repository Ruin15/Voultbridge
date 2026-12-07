export type UserLocationStatus =
  | 'idle'
  | 'locating'
  | 'located'
  | 'denied'
  | 'error';

export type LocationCoordinates = {
  latitude: number;
  longitude: number;
};
