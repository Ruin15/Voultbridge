import { Pressable } from 'react-native';
import type { MenuBackdropProps } from '../../types/selectVehicle.types';

export default function MenuBackdrop({
  isOpen,
  onClose,
  triggerRect,
  windowWidth,
  windowHeight,
}: MenuBackdropProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Close vehicle menu"
      onPress={() => {
        if (!isOpen) return;
        onClose();
      }}
      pointerEvents={isOpen ? 'auto' : 'none'}
      style={{
        position: 'absolute',
        left: -triggerRect.x,
        top: -triggerRect.y,
        width: windowWidth,
        height: windowHeight,
        backgroundColor: 'transparent',
      }}
    />
  );
}
