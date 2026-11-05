import {
  cancelAnimation,
  Easing,
  withTiming,
} from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { SETTLE_MS } from '../constants/navBar.constants';
import type { NavigationTab, NavigationTabLabel } from '../../navigationTabs';
import type { TabCenter } from '../types/navBar.types';

type UseIndicatorPressedAnimationArgs = {
  tabs: readonly NavigationTab[];
  tabCenters: TabCenter[];
  activeIndex: number;
  scanIndex: number;
  scanScale: number;
  setActiveTab: (tab: NavigationTabLabel) => void;
  positionX: SharedValue<number>;
  positionY: SharedValue<number>;
  indicatorScale: SharedValue<number>;
  scanContactProgress: SharedValue<number>;
  trailMix: SharedValue<number>;
};

export default function useIndicatorPressedAnimation({
  tabs,
  tabCenters,
  activeIndex,
  scanIndex,
  scanScale,
  setActiveTab,
  positionX,
  positionY,
  indicatorScale,
  scanContactProgress,
  trailMix,
}: UseIndicatorPressedAnimationArgs) {
  const animateToTab = (index: number) => {
    if (index === activeIndex) return;
    const label = tabs[index].label;
    const toScan = index === scanIndex;
    indicatorScale.set(withTiming(toScan ? scanScale : 1, {
      duration: SETTLE_MS,
      easing: Easing.out(Easing.cubic),
    }));
    scanContactProgress.set(withTiming(toScan ? 1 : 0, {
      duration: SETTLE_MS,
      easing: Easing.out(Easing.cubic),
    }));
    const target = tabCenters[index];
    if (!target) {
      setActiveTab(label);
      return;
    }

    cancelAnimation(positionX);
    cancelAnimation(positionY);
    trailMix.set(1);
    positionX.set(withTiming(target.x, {
      duration: SETTLE_MS,
      easing: Easing.out(Easing.cubic),
    }, (finished) => {
      if (finished) {
        scheduleOnRN(setActiveTab, label);
        trailMix.set(withTiming(0, {
          duration: SETTLE_MS,
          easing: Easing.out(Easing.cubic),
        }));
      }
    }));
    positionY.set(withTiming(target.y, {
      duration: SETTLE_MS,
      easing: Easing.out(Easing.cubic),
    }));
  };

  return animateToTab;
}
