import type { SharedValue } from 'react-native-reanimated';

export type ChargersDropdownDragOptions = {
  progress: SharedValue<number>;
  viewportHeight: number;
  onCollapse: (durationMs: number) => void;
};
