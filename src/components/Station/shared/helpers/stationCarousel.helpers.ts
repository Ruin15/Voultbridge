import type { SharedValue } from 'react-native-reanimated';
import type {
  CarouselItemAnimation,
  CarouselProps,
} from 'react-native-reanimated-carousel';
import {
  AXIS_NONE,
  getAxisLock,
} from '../../../Modal/StationCard/helpers/cardDrag.helpers';
import {
  CARD_DRAG_AXIS_LOCK_SLOP,
} from '../../../Modal/StationCard/constants/stationCard.constants';
import type { Station } from '../../../../types/station';
import { STATION_CAROUSEL_NEIGHBOR_SCALE } from '../constants/stationCarousel.constants';

export function createStationCarouselItemAnimation(
  sideOffset: number,
  itemSize: number,
  neighborOpacity: SharedValue<number>,
): CarouselItemAnimation {
  return (relativeProgress) => {
    'worklet';
    const distance = Math.min(1, Math.abs(relativeProgress));
    const scale = 1 - (1 - STATION_CAROUSEL_NEIGHBOR_SCALE) * distance;
    return {
      opacity: distance < 0.001 ? 1 : neighborOpacity.get(),
      zIndex: Math.round((1 - distance) * 100),
      transform: [
        { translateX: sideOffset + relativeProgress * itemSize },
        { scale },
      ],
    };
  };
}

export function configureStationCarouselPanGesture(
  gesture: Parameters<
    NonNullable<CarouselProps<Station>['onConfigurePanGesture']>
  >[0],
  axisLock: SharedValue<number>,
) {
  gesture
    .activeOffsetX([
      -CARD_DRAG_AXIS_LOCK_SLOP,
      CARD_DRAG_AXIS_LOCK_SLOP,
    ])
    .failOffsetY([
      -CARD_DRAG_AXIS_LOCK_SLOP,
      CARD_DRAG_AXIS_LOCK_SLOP,
    ])
    .onBegin(function onBegin() {
      'worklet';
      axisLock.set(AXIS_NONE);
    })
    .onStart(function onStart(event) {
      'worklet';
      if (axisLock.get() === AXIS_NONE) {
        axisLock.set(getAxisLock(event.translationX, event.translationY));
      }
    });
}
