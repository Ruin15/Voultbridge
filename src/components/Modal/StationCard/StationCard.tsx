import { useEffect, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useNavigationMetrics from '../../../context/NavigationMetricsContext/useNavigationMetrics';
import {
  getAvailabilityAccessibilityLabel,
  getAvailabilityLabel,
  getAvailabilityTone,
  getAvailableSlotCount,
  getStationDistanceLabel,
  getStationIdleFeeLabel,
  getStationLowestPriceLabel,
} from '../../../utils/station';
import type { Station } from '../../../types/station';
import ChargersDropdown from './ChargersDropdown';
import ChargersDropdownContent from './ChargersDropdownContent';
import DirectionConfirmation from './components/DirectionConfirmation';
import StationActions from '../../Station/shared/components/StationActions';
import StationCardHeader from './components/StationCardHeader';
import { getStationCardLayout } from './helpers/stationCardLayout';
import useCardSlideMotion from './hooks/useCardSlideMotion';
import useDirectionConfirmation from './hooks/useDirectionConfirmation';
import useUnfoldMotion from '../../../hooks/useUnfoldMotion';
import StationSkeleton from '../../Station/shared/components/StationSkeleton';
import StationCardShell from './components/StationCardShell';

type StationCardProps = {
  station: Station;
  unit: (value: number) => number;
  fontsLoaded: boolean;
  onClose: () => void;
  onStartCharging?: () => void;
  closeRequestKey?: number;
  isLoading?: boolean;
  active?: boolean;
  onCloseRequest?: () => void;
};

const noop = () => undefined;

export default function StationCard({
  station,
  unit,
  fontsLoaded,
  onClose,
  onStartCharging = noop,
  closeRequestKey = 0,
  isLoading = false,
  active = true,
  onCloseRequest,
}: StationCardProps) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { tabBarHeight } = useNavigationMetrics();
  const cardMotion = useCardSlideMotion(onClose);
  const dropdown = useUnfoldMotion();
  const [headerHeight, setHeaderHeight] = useState(0);
  const [actionsHeight, setActionsHeight] = useState(0);
  const [chargerContentHeight, setChargerContentHeight] = useState(0);
  const [selectedChargerId, setSelectedChargerId] = useState<string | null>(null);
  const directions = useDirectionConfirmation(station.coordinate);
  const { close: closeCard } = cardMotion;

  useEffect(() => {
    dropdown.open();
  }, [dropdown.open, station.id]);

  useEffect(() => {
    if (closeRequestKey > 0) {
      setSelectedChargerId(null);
      closeCard();
    }
  }, [closeCard, closeRequestKey]);

  useEffect(() => {
    setSelectedChargerId(null);
  }, [station.id]);
  const tone = getAvailabilityTone(station);
  const availabilityLabel = getAvailabilityLabel(station);
  const accessibilityLabel = getAvailabilityAccessibilityLabel(station);
  const maintenance = station.status === 'maintenance';
  const availableSlots = getAvailableSlotCount(station);
  const disabledReason = maintenance
    ? 'maintenance'
    : availableSlots === 0
      ? 'unavailable'
      : null;
  const cardLayout = getStationCardLayout({
    availableHeight: height,
    topInset: insets.top,
    bottomInset: insets.bottom,
    tabBarHeight,
    headerHeight,
    actionsHeight,
    contentHeight: chargerContentHeight,
    expanded: dropdown.isMounted,
    unit,
  });
  const cardMotionStyle = {
    borderRadius: cardMotion.isOpen ? unit(16) : unit(12),
  };
  if (isLoading) {
    return (
      <View style={{ position: 'absolute', left: unit(12), right: unit(12), bottom: cardLayout.bottomOffset }}>
        <StationSkeleton variant="card" unit={unit} />
      </View>
    );
  }
  return (
    <>
      <StationCardShell
        unit={unit}
        layout={cardLayout}
        cardStyle={cardMotionStyle}
        animatedStyle={cardMotion.animatedStyle}
        onLayoutHeight={cardMotion.setCardHeight}
      >
          <View
            onLayout={(event) =>
              setHeaderHeight(event.nativeEvent.layout.height)
            }
          >
            <StationCardHeader
              station={station}
              tone={tone}
              availabilityLabel={availabilityLabel}
              accessibilityLabel={accessibilityLabel}
              distanceLabel={getStationDistanceLabel(station)}
              lowestPriceLabel={getStationLowestPriceLabel(station)}
              idleFeeLabel={getStationIdleFeeLabel(station)}
              fontsLoaded={fontsLoaded}
              unit={unit}
              onClose={() => {
                directions.close();
                setSelectedChargerId(null);
                onCloseRequest?.();
                cardMotion.close();
              }}
            />
            <View
              style={{
                height: 1,
                marginTop: unit(8),
                backgroundColor: 'rgba(50,58,63,0.12)',
              }}
            />
            <ChargersDropdown
              expanded={dropdown.isOpen}
              onExpandedChange={dropdown.setExpanded}
              unit={unit}
              fontsLoaded={fontsLoaded}
              progress={dropdown.progress}
            />
          </View>
          {dropdown.isMounted ? (
            <ChargersDropdownContent
              key={station.id}
              station={station}
              unit={unit}
              fontsLoaded={fontsLoaded}
              expanded={dropdown.isOpen}
              progress={dropdown.progress}
              viewportHeight={cardLayout.scrollViewportHeight}
              onContentSizeChange={setChargerContentHeight}
              onCollapse={(durationMs) =>
                dropdown.setExpanded(false, durationMs)
              }
              selectedChargerId={selectedChargerId}
              onSelectedChargerChange={setSelectedChargerId}
              active={active}
            />
          ) : null}
          <View
            onLayout={(event) =>
              setActionsHeight(event.nativeEvent.layout.height)
            }
          >
            <StationActions
              variant="card"
              disabledReason={disabledReason}
              fontsLoaded={fontsLoaded}
              unit={unit}
              onStartCharging={onStartCharging}
              onDirections={directions.open}
              selected={selectedChargerId !== null}
              selectedChargerPointId={selectedChargerId}
            />
          </View>
      </StationCardShell>
      <DirectionConfirmation
        visible={directions.visible}
        confirming={directions.confirming}
        fontsLoaded={fontsLoaded}
        unit={unit}
        onConfirm={directions.confirm}
        onCancel={directions.close}
      />
    </>
  );
}
