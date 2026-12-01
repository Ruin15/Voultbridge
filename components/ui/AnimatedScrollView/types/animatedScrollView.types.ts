import type { ScrollViewProps } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

export type AnimatedScrollViewProps = Omit<ScrollViewProps, 'onScroll'> & {
  scrollY?: SharedValue<number>;
};

export type UseScrollItemEntranceOptions = {
  scrollY: SharedValue<number>;
  index: number;
  itemHeight: number;
  viewportHeight: number;
  itemWidth: number;
  distanceRatio?: number;
  minOpacity?: number;
  enabled?: boolean;
  exitAtTop?: boolean;
};
