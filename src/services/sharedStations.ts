import type { Station } from '../types/station';
import { StationNotFoundError } from './stationService';

let sharedStations: Station[] = [];

export function setSharedStations(stations: Station[]): void {
  sharedStations = stations;
}

export async function readSharedStationById(id: string): Promise<Station> {
  const station = sharedStations.find((item) => item.id === id);
  if (!station) throw new StationNotFoundError();
  return station;
}

export async function readSharedStations(): Promise<Station[]> {
  return sharedStations;
}