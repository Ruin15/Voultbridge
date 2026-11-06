import { useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import type { NavigationTab } from '../../navigationTabs';
import type { TabCenter } from '../types/navBar.types';

export default function useTabCenters(
  tabs: readonly NavigationTab[],
  unit: (value: number) => number,
  scanButtonSize: number,
) {
  const [tabCenters, setTabCenters] = useState<TabCenter[]>([]);
  const tabCentersReady = tabs.every((_, index) => tabCenters[index] !== undefined);

  const handleLayout = (index: number, isScan: boolean) => (event: LayoutChangeEvent) => {
    const center = {
      x: event.nativeEvent.layout.x + event.nativeEvent.layout.width / 2,
      y: event.nativeEvent.layout.y + (isScan ? scanButtonSize / 2 : unit(20)),
    };
    setTabCenters((current) => {
      if (current[index]?.x === center.x && current[index]?.y === center.y) return current;
      const next = [...current];
      next[index] = center;
      return next;
    });
  };

  return { tabCenters, tabCentersReady, handleLayout };
}
