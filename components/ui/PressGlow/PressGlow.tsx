import { Pressable } from 'react-native';
import {
  GLOW_DEFAULT_COLOR,
} from './constants/pressGlow.constants';
import GlowLayers from './components/GlowLayers';
import type { PressGlowProps } from './types/pressGlow.types';
import { usePressGlow } from './hooks/usePressGlow';

export default function PressGlow({
  style,
  children,
  glowColor = GLOW_DEFAULT_COLOR,
  glowDuration,
  glowDisabled,
  onLayout,
  onPressIn,
  ...rest
}: PressGlowProps) {
  const { containerRef, handleLayout, handlePressIn, diameter, glowStyle } =
    usePressGlow({ glowDuration, glowDisabled, onPressIn });

  return (
    <Pressable
      ref={containerRef}
      {...rest}
      onLayout={(event) => {
        handleLayout(event);
        onLayout?.(event);
      }}
      onPressIn={handlePressIn}
      style={[style, { overflow: 'hidden' }]}
    >
      {children}
      <GlowLayers diameter={diameter} color={glowColor} glowStyle={glowStyle} />
    </Pressable>
  );
}
