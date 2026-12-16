import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useNavigationMetrics from '../../../../context/NavigationMetricsContext/useNavigationMetrics';
import { useResponsiveUnit } from '../../../../responsiveDesign/responsiveDesign';
import { getStationCardLayout } from '../../../Modal/StationCard/helpers/stationCardLayout';
import {
  STATION_COLLAPSED_CARD_HEIGHT,
  STATION_FOCUS_GAP_RATIO,
} from '../constants/stationCarousel.constants';

export default function useStationFocusOffset() {
  const { unit } = useResponsiveUnit();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { tabBarHeight } = useNavigationMetrics();
  const { bottomOffset } = getStationCardLayout({
    availableHeight: height,
    topInset: insets.top,
    bottomInset: insets.bottom,
    tabBarHeight,
    headerHeight: 0,
    actionsHeight: 0,
    contentHeight: 0,
    expanded: false,
    unit,
  });
  const cardTop = height - bottomOffset - unit(STATION_COLLAPSED_CARD_HEIGHT);
  const targetY = cardTop - height * STATION_FOCUS_GAP_RATIO;
  return height / 2 - targetY;
}