function clamp(value: number, min: number, max: number): number {
  'worklet';
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export function entranceProgress(
  scrollY: number,
  index: number,
  itemHeight: number,
  viewportHeight: number
): number {
  'worklet';
  const itemTop = index * itemHeight - scrollY;
  const progress = (viewportHeight - itemTop) / itemHeight;
  return clamp(progress, 0, 1);
}
