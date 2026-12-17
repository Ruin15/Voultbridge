import { useCallback, useEffect } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import type { StationCardGeometry, StationCardInteraction } from '../types/stationCard.types';
import type useCardSlideMotion from './useCardSlideMotion';
import type useDirectionConfirmation from './useDirectionConfirmation';
import useCardDragMotion from './useCardDragMotion';
import useStationCardBackHandler from './useStationCardBackHandler';
import type useUnfoldMotion from '../../../../hooks/useUnfoldMotion';
import type { getStationCardLayout } from '../helpers/stationCardLayout';

type Options = {
  stationId: string;
  active: boolean;
  animateEntrance: boolean;
  closeRequestKey: number;
  headerHeight: number;
  actionsHeight: number;
  chargerContentHeight: number;
  axisLock: SharedValue<number>;
  cardMotion: ReturnType<typeof useCardSlideMotion>;
  dropdown: ReturnType<typeof useUnfoldMotion>;
  directions: ReturnType<typeof useDirectionConfirmation>;
  layout: ReturnType<typeof getStationCardLayout>;
  onCloseRequest?: () => void;
  onCardInteractionChange?: (
    stationId: string,
    interaction: StationCardInteraction,
  ) => void;
  onCardGeometryChange?: (
    stationId: string,
    geometry: StationCardGeometry,
  ) => void;
};

export default function useStationCardInteraction({
  stationId,
  active,
  animateEntrance,
  closeRequestKey,
  headerHeight,
  actionsHeight,
  chargerContentHeight,
  axisLock,
  cardMotion,
  dropdown,
  directions,
  layout,
  onCloseRequest,
  onCardInteractionChange,
  onCardGeometryChange,
}: Options) {
  const requestClose = useCallback(() => {
    if (onCloseRequest) onCloseRequest();
    else cardMotion.close();
  }, [cardMotion.close, onCloseRequest]);

  useEffect(() => {
    // if (active && animateEntrance) dropdown.open();
    if (active && animateEntrance) {
  console.log('TEMP entrance open() called', stationId);
  dropdown.open();}
  }, [active, animateEntrance, dropdown.open, stationId]);

  useEffect(() => {
    if (closeRequestKey > 0) cardMotion.close();
  }, [cardMotion.close, closeRequestKey]);
  useEffect(() => {
  console.log('TEMP', stationId, 'drag enabled',
    active && !directions.visible && !dropdown.isSnapping && closeRequestKey === 0,
    'isOpen', dropdown.isOpen, 'snapping', dropdown.isSnapping);
}, [active, closeRequestKey, directions.visible, dropdown.isOpen, dropdown.isSnapping, stationId]);

  const fixedCardHeight =
    headerHeight +
    actionsHeight +
    layout.verticalPadding * 2 +
    layout.contentGap * 2;
  const availableContentHeight = Math.max(
    0,
    layout.maxCardHeight - fixedCardHeight,
  );
  const openTravel = Math.min(chargerContentHeight, availableContentHeight);
  const dragTravel = openTravel || availableContentHeight;
  const collapsedHeight = Math.min(
    layout.maxCardHeight,
    Math.max(layout.minCardHeight, fixedCardHeight),
  );
  const dragGesture = useCardDragMotion({
    openProgress: dropdown.progress,
    cardProgress: cardMotion.progress,
    cardHeight: cardMotion.cardHeight,
    axisLock,
    snapping: dropdown.snapping,
    openTravel: dragTravel,
    enabled:
      active && !directions.visible && !dropdown.isSnapping && closeRequestKey === 0,
    onExpand: dropdown.open,
    onCollapse: dropdown.close,
    onClose: requestClose,
    beginSnap: dropdown.beginSnap,
    finishSnap: dropdown.finishSnap,
  });
  const onExpandedChange = useCallback(
    (expanded: boolean) => {
      if (!dropdown.snapping.get()) dropdown.setExpanded(expanded);
    },
    [dropdown],
  );

  useStationCardBackHandler({
    active,
    expanded: dropdown.isOpen,
    snapping: dropdown.isSnapping,
    closing: closeRequestKey > 0,
    directionVisible: directions.visible,
    onCollapse: dropdown.close,
    onClose: requestClose,
  });
  useEffect(() => {
    if (!active) return;
    onCardInteractionChange?.(stationId, {
      expanded: dropdown.isOpen,
      snapping: dropdown.isSnapping,
      directionVisible: directions.visible,
    });
  }, [
    active,
    directions.visible,
    dropdown.isOpen,
    dropdown.isSnapping,
    onCardInteractionChange,
    stationId,
  ]);
  useEffect(() => {
    if (!active || headerHeight === 0 || actionsHeight === 0) return;
    onCardGeometryChange?.(stationId, {
      collapsedHeight,
      openTravel,
      openProgress: dropdown.progress,
    });
  }, [
    actionsHeight,
    active,
    collapsedHeight,
    dropdown.progress,
    headerHeight,
    onCardGeometryChange,
    openTravel,
    stationId,
  ]);

  return {
    requestClose,
    dragGesture,
    onExpandedChange,
    dropdownDisabled:
      !active || dropdown.isSnapping || directions.visible,
  };
}
