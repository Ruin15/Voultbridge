import type { BlurViewProps } from 'expo-blur';
import type { NavigationTab, NavigationTabLabel } from '../../navigationTabs';

export type NavBarProps = {
  tabs: readonly NavigationTab[];
  unit: (value: number) => number;
  mapBlurTarget?: BlurViewProps['blurTarget'];
  activeTab: NavigationTabLabel | '';
  setActiveTab: (tab: NavigationTabLabel) => void;
  visible?: boolean;
}

export type TabCenter = { x: number; y: number };
