import { useEffect, useState } from 'react';
import useDeferredContent from './hooks/useDeferredContent';
import { STATION_CARD_CONTENT_MOUNT_DELAY_MS } from './constants/stationCard.constants';
import { View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import type { Station } from '../../../types/station';
import ChargersDropdownContent from './ChargersDropdownContent';
import DirectionConfirmation from './components/DirectionConfirmation';
import StationActions from '../../Station/shared/components/StationActions';
import StationCardHeaderDragArea from './components/StationCardHeaderDragArea';
import { getStationCardSummary } from './helpers/getStationCardSummary';
import useCardSlideMotion from './hooks/useCardSlideMotion';
import useDirectionConfirmation from './hooks/useDirectionConfirmation';
import useStationCardInteraction from './hooks/useStationCardInteraction';
import useStationCardMeasurements from './hooks/useStationCardMeasurements';
import useUnfoldMotion from '../../../hooks/useUnfoldMotion';
import StationCardShell from './components/StationCardShell';
import StationCardLoading from './components/StationCardLoading';
import type {
  StationCardGeometry,
  StationCardInteraction,
} from './types/stationCard.types';

type StationCardProps = {
  station: Station;
  unit: (value: number) => number;
  cardWidth: number;
  fontsLoaded: boolean;
  onClose: () => void;
  onStartCharging?: () => void;
  closeRequestKey?: number;
  isLoading?: boolean;
  active?: boolean;
  animateEntrance?: boolean;
  onCloseRequest?: () => void;
  axisLock: SharedValue<number>;
  onCardInteractionChange?: (
    stationId: string,
    interaction: StationCardInteraction,
  ) => void;
  onCardGeometryChange?: (
    stationId: string,
    geometry: StationCardGeometry,
  ) => void;
};

const noop = () => undefined;


export default function StationCard({
  station,
  unit,
  cardWidth,
  fontsLoaded,
  onClose,
  onStartCharging = noop,
  closeRequestKey = 0,
  isLoading = false,
  active = true,
  animateEntrance = true,
  onCloseRequest,
  axisLock,
  onCardInteractionChange,
  onCardGeometryChange,
}: StationCardProps) {
  const cardMotion = useCardSlideMotion(onClose, animateEntrance);
  const dropdown = useUnfoldMotion();
  const measurements = useStationCardMeasurements(dropdown.isMounted, unit);
  const [selectedChargerId, setSelectedChargerId] = useState<string | null>(null);
  const directions = useDirectionConfirmation(station.coordinate);
  const contentReady = useDeferredContent(STATION_CARD_CONTENT_MOUNT_DELAY_MS);

  useEffect(() => {
    if (closeRequestKey > 0) setSelectedChargerId(null);
  }, [closeRequestKey]);
  useEffect(() => {
    setSelectedChargerId(null);
  }, [station.id]);
  useEffect(() => {
    if (!active) setSelectedChargerId(null);
  }, [active]);
    useEffect(() => {
    console.log('TEMP card mounted', station.id); // TEMP
    return () => console.log('TEMP card unmounted', station.id); // TEMP
  }, []);
  useEffect(() => {
    console.log('TEMP card', station.id, 'active', active); // TEMP
  }, [station.id, active]);
  
  const summary = getStationCardSummary(station);
  const interaction = useStationCardInteraction({
    stationId: station.id,
    active,
    animateEntrance,
    closeRequestKey,
    headerHeight: measurements.headerHeight,
    actionsHeight: measurements.actionsHeight,
    chargerContentHeight: measurements.contentHeight,
    axisLock,
    cardMotion,
    dropdown,
    directions,
    layout: measurements.layout,
    onCloseRequest,
    onCardInteractionChange,
    onCardGeometryChange,
  });
  const cardMotionStyle = {
    borderRadius: cardMotion.isOpen ? unit(16) : unit(12),
  };
  if (isLoading) return <StationCardLoading cardWidth={cardWidth} unit={unit} />;
  return (
    <>
      <StationCardShell
        unit={unit}
        cardWidth={cardWidth}
        layout={{ ...measurements.layout, bottomOffset: 0 }}
        cardStyle={cardMotionStyle}
        animatedStyle={cardMotion.animatedStyle}
        interactive={active && closeRequestKey === 0}
        onLayoutHeight={cardMotion.setCardHeight}
      >
        <View
          onLayout={(event) =>
            measurements.setHeaderHeight(event.nativeEvent.layout.height)
          }
        >
          <StationCardHeaderDragArea
            gesture={interaction.dragGesture}
            header={{
              station,
              tone: summary.tone,
              availabilityLabel: summary.availabilityLabel,
              accessibilityLabel: summary.accessibilityLabel,
              distanceLabel: summary.distanceLabel,
              lowestPriceLabel: summary.lowestPriceLabel,
              idleFeeLabel: summary.idleFeeLabel,
              onClose: () => {
                directions.close();
                setSelectedChargerId(null);
                interaction.requestClose();
              },
            }}
            unit={unit}
            fontsLoaded={fontsLoaded}
            expanded={dropdown.isOpen}
            onExpandedChange={interaction.onExpandedChange}
            progress={dropdown.progress}
            disabled={interaction.dropdownDisabled}
          />
        </View>
        
        {active || contentReady || dropdown.isMounted ? (
          <ChargersDropdownContent
            key={station.id}
            station={station}
            unit={unit}
            fontsLoaded={fontsLoaded}
            expanded={dropdown.isOpen}
            progress={dropdown.progress}
            viewportHeight={measurements.layout.scrollViewportHeight}
            onContentSizeChange={measurements.setContentHeight}
            onCollapse={(durationMs) =>
              dropdown.setExpanded(false, durationMs)
            }
            selectedChargerId={selectedChargerId}
            onSelectedChargerChange={setSelectedChargerId}
            active={active}
            axisLock={axisLock}
            snapping={dropdown.snapping}
            dragEnabled={
              active &&
              dropdown.isOpen &&
              !dropdown.isSnapping &&
              !directions.visible
            }
            beginSnap={dropdown.beginSnap}
            finishSnap={dropdown.finishSnap}
          />
        ) : null}

          <View
            onLayout={(event) =>
              measurements.setActionsHeight(event.nativeEvent.layout.height)
            }
          >
            <StationActions
              variant="card"
              disabledReason={summary.disabledReason}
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
