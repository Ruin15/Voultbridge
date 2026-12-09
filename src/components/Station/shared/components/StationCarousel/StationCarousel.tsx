import { useEffect, useRef } from 'react';
import { useWindowDimensions, View } from 'react-native';
import {
  Carousel,
  type CarouselItemAnimation,
  type CarouselRef,
} from 'react-native-reanimated-carousel';
import type { Station } from '../../../../../types/station';
import StationCard from '../../../../Modal/StationCard';
import {
  STATION_CAROUSEL_NEIGHBOR_SCALE,
  STATION_CAROUSEL_SIDE_GAP,
} from '../../constants/stationCarousel.constants';
import { getNearbyStations } from '../../helpers/getNearbyStations';

const stationCarouselItemAnimation: CarouselItemAnimation = (
  relativeProgress,
) => {
  'worklet';

  return {
    transform: [
      {
        scale:
          1 -
          (1 - STATION_CAROUSEL_NEIGHBOR_SCALE) *
            Math.min(1, Math.abs(relativeProgress)),
      },
    ],
  };
};

type StationCarouselProps = {
  openedStationId: string;
  stations: Station[];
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
  unit,
  fontsLoaded,
  carouselRef,
  onActiveStationChange,
  onCloseRequest,
  onClose,
  onStartCharging,
  closeRequestKey,
}: StationCarouselProps) {
  const { width } = useWindowDimensions();
  const nearbyStations = getNearbyStations(openedStationId, stations);
  const itemSize = width - unit(STATION_CAROUSEL_SIDE_GAP);
  const activeIndexRef = useRef(0);

  useEffect(() => {
    activeIndexRef.current = 0;
  }, [openedStationId]);

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        right: 0,
        bottom: 0,
        left: 0,
        height: '100%',
      }}
    >
      <Carousel
        ref={carouselRef}
        data={nearbyStations}
        keyExtractor={(station) => station.id}
        defaultIndex={0}
        loop={false}
        itemSize={itemSize}
        style={{ flex: 1 }}
        contentContainerStyle={{ alignItems: 'center' }}
        renderWindowSize={3}
        snapMode="page"
        itemAnimation={stationCarouselItemAnimation}
        onConfigurePanGesture={(gesture) =>
          gesture.activeOffsetX([-8, 8]).failOffsetY([-8, 8])
        }
        onSnapToItem={(index) => {
          if (index === activeIndexRef.current) return;
          activeIndexRef.current = index;
          onActiveStationChange(nearbyStations[index].id);
        }}
        renderItem={({ item, index }) => (
          <StationCard
            key={item.id}
            station={item}
            unit={unit}
            fontsLoaded={fontsLoaded}
            active={index === activeIndexRef.current}
            onCloseRequest={onCloseRequest}
            onClose={onClose}
            onStartCharging={() => onStartCharging(item.id)}
            closeRequestKey={closeRequestKey}
          />
        )}
      />
    </View>
  );
}
