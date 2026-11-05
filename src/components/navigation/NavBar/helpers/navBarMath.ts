import type { TabCenter } from '../types/navBar.types';
import { BAR_BORDER_WIDTH } from '../constants/navBar.constants';

export function getBarBorderPath(
  width: number,
  height: number,
  cx: number,
  cy: number,
  gapR: number,
): string {
  const s = BAR_BORDER_WIDTH / 2;
  const r = height / 2 - s;
  const top = s;
  const bottom = height - s;
  const left = s;
  const right = width - s;
  const dy = cy - top;
  const dx = Math.abs(dy) < gapR
    ? Math.sqrt(gapR * gapR - dy * dy)
    : 0;

  return `M ${cx + dx} ${top} H ${right - r} A ${r} ${r} 0 0 1 ${right - r} ${bottom} H ${left + r} A ${r} ${r} 0 0 1 ${left + r} ${top} H ${cx - dx}`;
}

export function clamp(value: number, min: number, max: number): number {
  'worklet';
  return Math.max(min, Math.min(max, value));
}

export function getNearestTabIndex(
  positions: readonly TabCenter[],
  x: number,
  fallbackIndex: number,
): number {
  'worklet';
  let nearestIndex = fallbackIndex;
  let nearestDistance = Number.POSITIVE_INFINITY;

  for (let index = 0; index < positions.length; index += 1) {
    const distance = Math.abs(positions[index].x - x);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestIndex = index;
    }
  }

  return nearestIndex;
}

export function getGrowProgress(indicatorX: number, centerX: number, range: number): number {
  'worklet';
  return clamp(1 - Math.abs(indicatorX - centerX) / range, 0, 1);
}

export function getMaskGeometry(
  half: number,
  indicatorX: number,
  indicatorY: number,
  centerX: number,
  centerY: number,
  diameter: number,
  scale: number,
): { left: number; top: number; diameter: number } {
  'worklet';
  const localDiameter = diameter / scale;

  return {
    left: half + (indicatorX - centerX) / scale - localDiameter / 2,
    top: half + (indicatorY - centerY) / scale - localDiameter / 2,
    diameter: localDiameter,
  };
}
