import { useEffect } from 'react';
import { BackHandler } from 'react-native';

type StationCardBackHandlerOptions = {
  active: boolean;
  expanded: boolean;
  snapping: boolean;
  closing: boolean;
  directionVisible: boolean;
  onCollapse: () => void;
  onClose: () => void;
};

export default function useStationCardBackHandler({
  active,
  expanded,
  snapping,
  closing,
  directionVisible,
  onCollapse,
  onClose,
}: StationCardBackHandlerOptions) {
  useEffect(() => {
    if (!active) return;
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (closing || snapping || directionVisible) return true;
        if (expanded) onCollapse();
        else onClose();
        return true;
      },
    );

    return () => subscription.remove();
  }, [
    active,
    closing,
    directionVisible,
    expanded,
    onClose,
    onCollapse,
    snapping,
  ]);
}
