import { cancelAnimation, Easing, withTiming } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import { usePanGesture } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import { SETTLE_MS } from '../constants/navBar.constants';
import { clamp, getNearestTabIndex } from '../helpers/navBarMath';
import type { NavigationTab, NavigationTabLabel } from '../../navigationTabs';
import type { TabCenter } from '../types/navBar.types';

type UseNavBarGestureArgs = {
  tabs: readonly NavigationTab[];
  tabCenters: TabCenter[];
  tabCentersReady: boolean;
  activeIndex: number;
  scanIndex: number;
  firstStandardTabIndex: number;
  setActiveTab: (tab: NavigationTabLabel) => void;
  indicatorSize: number;
  scanButtonSize: number;
  scanTabRadius: number;
  scanScale: number;
  positionX: SharedValue<number>;
  positionY: SharedValue<number>;
  dragStartX: SharedValue<number>;
  isDragging: SharedValue<boolean>;
  dragDirection: SharedValue<number>;
  scanContactProgress: SharedValue<number>;
  indicatorScale: SharedValue<number>;
  growMix: SharedValue<number>;
};

export default function useNavBarGesture({
  tabs,
  tabCenters,
  tabCentersReady,
  activeIndex,
  scanIndex,
  firstStandardTabIndex,
  setActiveTab,
  indicatorSize,
  scanTabRadius,
  scanScale,
  positionX,
  positionY,
  dragStartX,
  isDragging,
  dragDirection,
  scanContactProgress,
  indicatorScale,
  growMix,
}: UseNavBarGestureArgs) {
  return usePanGesture({
    activeOffsetX: [-6, 6],
    failOffsetY: [-16, 16],

    onFinalize: () => {
      dragDirection.set(0);
    },

    onActivate: () => {
      cancelAnimation(positionX);
      cancelAnimation(positionY);
      dragStartX.set(positionX.get());
      isDragging.set(true);
      growMix.set(withTiming(1, {
        duration: SETTLE_MS,
        easing: Easing.out(Easing.cubic),
      }));
    },
    onUpdate: (event) => {
      const positions = tabCenters;
      if (!tabCentersReady) return;
      const minX = positions[0].x;
      const maxX = positions[positions.length - 1].x;
      const nextX = clamp(dragStartX.get() + event.translationX, minX, maxX);
      const previousX = positionX.get();
      if (nextX !== previousX) dragDirection.set(nextX > previousX ? 1 : -1);
      positionX.set(nextX);

      const scanCenter = positions[scanIndex];
      const firstStandardCenter = positions[firstStandardTabIndex];
      const contactDistance = scanCenter ? Math.abs(nextX - scanCenter.x) : Number.POSITIVE_INFINITY;
      const contactRange = scanTabRadius + indicatorSize / 2;
      const contactProgress = clamp(1 - contactDistance / contactRange, 0, 1);
      const nextScale = 1 + (scanScale - 1) * contactProgress;

      scanContactProgress.set(contactProgress);
      indicatorScale.set(nextScale);
      if (scanCenter && firstStandardCenter) {
        positionY.set(
          firstStandardCenter.y + (scanCenter.y - firstStandardCenter.y) * contactProgress,
        );
      }
    },
    onDeactivate: (event) => {
      isDragging.set(false);
      growMix.set(withTiming(0, {
        duration: SETTLE_MS,
        easing: Easing.out(Easing.cubic),
      }));
      const positions = tabCenters;
      if (activeIndex < 0 || !tabCentersReady) return;

      let nearestIndex = getNearestTabIndex(positions, positionX.get(), activeIndex);

      if (event.canceled) nearestIndex = activeIndex;
      const target = positions[nearestIndex];
      const toScan = nearestIndex === scanIndex;
      indicatorScale.set(withTiming(toScan ? scanScale : 1, {
        duration: SETTLE_MS,
        easing: Easing.out(Easing.cubic),
      }));
      scanContactProgress.set(withTiming(toScan ? 1 : 0, {
        duration: SETTLE_MS,
        easing: Easing.out(Easing.cubic),
      }));
      positionX.set(withTiming(target.x, {
        duration: SETTLE_MS,
        easing: Easing.out(Easing.cubic),
      }, (finished) => {
        if (finished && nearestIndex !== activeIndex && !event.canceled) {
          scheduleOnRN(setActiveTab, tabs[nearestIndex].label);
        }
      }));
      positionY.set(withTiming(target.y, {
        duration: SETTLE_MS,
        easing: Easing.out(Easing.cubic),
      }));
    },
  });
}
