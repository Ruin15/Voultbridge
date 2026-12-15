import { useEffect, useMemo, useRef } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import {
  Carousel,
  type CarouselRef,
} from 'react-native-reanimated-carousel';
import useNavigationMetrics from '../../../../../context/NavigationMetricsContext/useNavigationMetrics';
import { getStationCardLayout } from '../../../../Modal/StationCard/helpers/stationCardLayout';
import type {
  Station,
  StationCoordinate,
} from '../../../../../types/station';
import StationCard from '../../../../Modal/StationCard';
import {
  STATION_CAROUSEL_CARD_EDGE_INSET,
  STATION_CAROUSEL_CARD_GAP,
  STATION_CAROUSEL_LOOP_MIN_STATIONS,
  STATION_CAROUSEL_NEIGHBOR_SCALE,
  STATION_CAROUSEL_ROW_MOUNT_DELAY_MS,
} from '../../constants/stationCarousel.constants';
import { getStationCarouselRow } from '../../helpers/getStationCarouselRow';
import useDeferredContent from '../../../../Modal/StationCard/hooks/useDeferredContent';
import { getNearbyStations } from '../../helpers/getNearbyStations';
import { configureStationCarouselPanGesture } from '../../helpers/stationCarousel.helpers';
import useStationCarouselMotion from '../../hooks/useStationCarouselMotion';
import { STATION_TAB_EDGE_INSET } from '../../../../../constants/station.constants';

type StationCarouselProps = {
  openedStationId: string;
  stations: Station[];
  referenceCoordinate: StationCoordinate | null;
  unit: (value: number) => number;
  fontsLoaded: boolean;
  carouselRef: React.RefObject<CarouselRef | null>;
  onActiveStationChange: (stationId: string) => void;
  onCloseRequest: () => void;
  onClose: () => void;
  onStartCharging: (stationId: string) => void;
  closeRequestKey: number;
};

export default function StationCarousel({
  openedStationId,
  stations,
  referenceCoordinate,
  unit,
  fontsLoaded,
  carouselRef,
  onActiveStationChange,
  onCloseRequest,
  onClose,
  onStartCharging,
  closeRequestKey,
}: StationCarouselProps) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { tabBarHeight } = useNavigationMetrics();
  // const cardWidth = width - unit(STATION_TAB_EDGE_INSET) * 2;
  const cardGap = unit(STATION_CAROUSEL_CARD_GAP);
  const cardWidth = width - unit(STATION_CAROUSEL_CARD_EDGE_INSET) * 2;
  const itemSize =
    (cardWidth * (1 + STATION_CAROUSEL_NEIGHBOR_SCALE)) / 2 + cardGap;
  const nearbyStations = useMemo(
    () => getNearbyStations(openedStationId, stations, referenceCoordinate),
    [openedStationId, referenceCoordinate, stations],
  );
  const carouselBounds = getStationCardLayout({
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

  const entryStationIdRef = useRef(openedStationId);
  const rowReady = useDeferredContent(STATION_CAROUSEL_ROW_MOUNT_DELAY_MS);
  const row = useMemo(
    () =>
      getStationCarouselRow(nearbyStations, entryStationIdRef.current, rowReady),
    [nearbyStations, rowReady],
  );
  const openedStationIndex = row.findIndex(
    (station) => station.id === openedStationId,
  );

  const initialIndex = Math.max(0, openedStationIndex);
  const activeIndexRef = useRef(initialIndex);
  const motion = useStationCarouselMotion({
    stations: row,
    activeIndexRef,
    maxCardHeight: carouselBounds.maxCardHeight,
    sideOffset: (width - cardWidth) / 2,
    itemSize,
    closing: closeRequestKey > 0,
  });

  console.log('[StationCarousel dimensions]', {
  screenWidth: width,
  cardWidth,
  itemSize,
  cardGap,
  sideOffset: (width - itemSize) / 2,
  widthDifference: cardWidth - itemSize,
});

  const entrancePendingRef = useRef(true);

  useEffect(() => {
    if (activeIndexRef.current !== initialIndex) {
      motion.setActiveIndex(initialIndex);
    }

    console.log('TEMP 3 carousel mounted at', Date.now());
    
  }, [initialIndex, motion.setActiveIndex]);

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        right: 0,
        bottom: carouselBounds.bottomOffset,
        left: 0,
      }}
    >
      <Animated.View
        pointerEvents={
          motion.activeCardGeometry && closeRequestKey === 0
            ? 'box-none'
            : 'none'
        }
        style={[
          { width: '100%', 
            height: carouselBounds.maxCardHeight,
          },
          motion.viewportStyle,

        ]}
      >
        <Carousel
          ref={carouselRef}
          data={row}
          keyExtractor={(station) => station.id}
          defaultIndex={initialIndex}
          loop={row.length >= STATION_CAROUSEL_LOOP_MIN_STATIONS}
          itemSize={itemSize}
          scrollEnabled={
            closeRequestKey === 0 &&
            !motion.cardInteraction.expanded &&
            !motion.cardInteraction.snapping &&
            !motion.cardInteraction.directionVisible
          }
          style={{ 
            flex: 1, 
            width,
            pointerEvents: 'box-none',
          }}
          contentContainerStyle={{
            alignItems: 'center',
            pointerEvents: 'box-none',
          }}
          renderWindowSize={3}
          snapMode="page"
          itemAnimation={motion.itemAnimation}
          onScrollStart={() => {
            entrancePendingRef.current = false;
          }}
          onConfigurePanGesture={(gesture) =>
            configureStationCarouselPanGesture(gesture, motion.axisLock)
          }
          onSnapToItem={(index) => {
                        console.log('TEMP snap', index, row.length, activeIndexRef.current); // TEMP
            if (index === activeIndexRef.current) return;
            entrancePendingRef.current = false;
            motion.setActiveIndex(index);
            onActiveStationChange(row[index].id)
          }}
          renderItem={({ item, index }) => (         
            <StationCard
              key={item.id}
              station={item}
              unit={unit}
              cardWidth={cardWidth}
              fontsLoaded={fontsLoaded}
              active={index === activeIndexRef.current}
              animateEntrance={
                entrancePendingRef.current &&
                item.id === entryStationIdRef.current
              }
              onCloseRequest={onCloseRequest}
              onClose={onClose}
              onStartCharging={() => onStartCharging(item.id)}
              closeRequestKey={
                index === activeIndexRef.current ? closeRequestKey : 0
              }
              axisLock={motion.axisLock}
              onCardInteractionChange={motion.handleCardInteractionChange}
              onCardGeometryChange={motion.handleCardGeometryChange}
            />
          )}
        />
      </Animated.View>
    </View>
  );
}
