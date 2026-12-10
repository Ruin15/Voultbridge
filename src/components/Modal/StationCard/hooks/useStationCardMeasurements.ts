import { useState } from 'react';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useNavigationMetrics from '../../../../context/NavigationMetricsContext/useNavigationMetrics';
import { getStationCardLayout } from '../helpers/stationCardLayout';

export default function useStationCardMeasurements(
  expanded: boolean,
  unit: (value: number) => number,
) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { tabBarHeight } = useNavigationMetrics();
  const [headerHeight, setHeaderHeight] = useState(0);
  const [actionsHeight, setActionsHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const layout = getStationCardLayout({
    availableHeight: height,
    topInset: insets.top,
    bottomInset: insets.bottom,
    tabBarHeight,
    headerHeight,
    actionsHeight,
    contentHeight,
    expanded,
    unit,
  });

  return {
    layout,
    headerHeight,
    actionsHeight,
    contentHeight,
    setHeaderHeight,
    setActionsHeight,
    setContentHeight,
  };
}
