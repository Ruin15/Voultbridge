import { useCallback, useEffect, useMemo, useState } from 'react';
import type { MutableRefObject } from 'react';
import {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { AXIS_NONE } from '../../../Modal/StationCard/helpers/cardDrag.helpers';
import type {
  StationCardGeometry,
  StationCardInteraction,
} from '../../../Modal/StationCard/types/stationCard.types';
import type { Station } from '../../../../types/station';
import { createStationCarouselItemAnimation } from '../helpers/stationCarousel.helpers';

type Options = {
  stations: Station[];
  activeIndexRef: MutableRefObject<number>;
  maxCardHeight: number;
  sideOffset: number;
  itemSize: number;
  closing: boolean;
};

const COLLAPSED_INTERACTION: StationCardInteraction = {
  expanded: false,
  snapping: false,
  directionVisible: false,
};

export default function useStationCarouselMotion({
  stations,
  activeIndexRef,
  maxCardHeight,
  sideOffset,
  itemSize,
  closing,
}: Options) {
  const axisLock = useSharedValue(AXIS_NONE);
  const neighborOpacity = useSharedValue(0);
  const [activeCardGeometry, setActiveCardGeometry] =
    useState<StationCardGeometry | null>(null);
  const [cardInteraction, setCardInteraction] =
    useState<StationCardInteraction>({
      ...COLLAPSED_INTERACTION,
      expanded: true,
    });
  const viewportStyle = useAnimatedStyle(
    () => {
      'worklet';
      const height = activeCardGeometry
        ? activeCardGeometry.collapsedHeight +
          activeCardGeometry.openTravel *
            activeCardGeometry.openProgress.get()
        : maxCardHeight;
      return { height: Math.max(1, Math.min(maxCardHeight, height)) };
    },
    [activeCardGeometry, maxCardHeight],
  );
   
  const itemAnimation = useMemo(
    () =>
      createStationCarouselItemAnimation(sideOffset, itemSize, neighborOpacity),
    [itemSize, neighborOpacity, sideOffset],
  );

  useEffect(() => {
    if (closing) {
      neighborOpacity.set(0);
      return;
    }
    neighborOpacity.set(
      withTiming(cardInteraction.expanded ? 0 : 1, { duration: 180 }),
    );
  }, [cardInteraction.expanded, closing, neighborOpacity]);

  const handleCardInteractionChange = useCallback(
    (stationId: string, interaction: StationCardInteraction) => {
      if (stations[activeIndexRef.current]?.id === stationId) {
        setCardInteraction(interaction);
      }
    },
    [activeIndexRef, stations],
  );
  const handleCardGeometryChange = useCallback(
    (stationId: string, geometry: StationCardGeometry) => {
      if (stations[activeIndexRef.current]?.id === stationId) {
        setActiveCardGeometry(geometry);
      }
    },
    [activeIndexRef, stations],
  );
  const setActiveIndex = useCallback(
    (index: number) => {
      activeIndexRef.current = index;
      setActiveCardGeometry(null);
      setCardInteraction(COLLAPSED_INTERACTION);
    },
    [activeIndexRef],
  );
  return {
    axisLock,
    activeCardGeometry,
    cardInteraction,
    viewportStyle,
    itemAnimation,
    handleCardInteractionChange,
    handleCardGeometryChange,
    setActiveIndex,
  };
}
