import type { SharedValue } from 'react-native-reanimated';

export type StationCardInteraction = {
  expanded: boolean;
  snapping: boolean;
  directionVisible: boolean;
};

export type StationCardGeometry = {
  collapsedHeight: number;
  openTravel: number;
  openProgress: SharedValue<number>;
};

export type ChargersDropdownDragOptions = {
  progress: SharedValue<number>;
  axisLock: SharedValue<number>;
  snapping: SharedValue<boolean>;
  viewportHeight: number;
  enabled: boolean;
  onCollapse: (durationMs: number) => void;
  beginSnap: () => void;
  finishSnap: (finished?: boolean) => void;
};
