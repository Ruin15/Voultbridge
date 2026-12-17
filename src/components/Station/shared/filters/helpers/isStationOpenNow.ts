import type { Station, StationOpeningHours } from '../../../../../types/station';

const TIME_PATTERN = /^(\d{1,2}):(\d{2})$/;

function parseMinutes(value: string): number | null {
  const match = TIME_PATTERN.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 24 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function isWithinOpeningHours(
  hours: StationOpeningHours | undefined,
  now: Date,
): boolean {
  if (!hours || 'is24Hours' in hours) return true;
  const opens = parseMinutes(hours.opensAt);
  const closes = parseMinutes(hours.closesAt);
  if (opens === null || closes === null || opens === closes) return true;

  const current = now.getHours() * 60 + now.getMinutes();
  return opens < closes
    ? current >= opens && current < closes
    : current >= opens || current < closes;
}

export function isStationOpenNow(station: Station, now: Date) {
  return (
    station.status === 'active' &&
    isWithinOpeningHours(station.openingHours, now)
  );
}