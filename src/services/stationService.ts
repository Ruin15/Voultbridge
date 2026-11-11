import { MOCK_STATIONS } from '../constants/station.constants';
import type { Station } from '../types/station';

export class StationNotFoundError extends Error {
  constructor() {
    super('Station not found.');
    this.name = 'StationNotFoundError';
  }
}

export function readStations(): Promise<Station[]>;
export function readStations(id: string): Promise<Station | undefined>;
export function readStations(
  id?: string,
): Promise<Station[] | Station | undefined> {
  if (id !== undefined) {
    return Promise.resolve(MOCK_STATIONS.find((station) => station.id === id));
  }

  return Promise.resolve(MOCK_STATIONS);
}

export async function readStationById(id: string): Promise<Station> {
  const station = await readStations(id);
  if (!station) throw new StationNotFoundError();
  return station;
}
