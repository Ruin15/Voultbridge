import { BlurView } from 'expo-blur';
import { StyleSheet, View } from 'react-native';
import {
  GLASS_BLUR_INTENSITY,
  GLASS_BORDER_COLOR,
  GLASS_OVERLAY_COLOR,
} from './constants/glassSurface.constants';
import type { GlassSurfaceProps } from './types/glassSurface.types';

// Frosted glass: blurred map + light white layer + hairline border.
// overflow hidden clips the blur to the rounded corners on Android.
export default function GlassSurface({
  blurTarget,
  radius,
  style,
  intensity = GLASS_BLUR_INTENSITY,
  overlayColor = GLASS_OVERLAY_COLOR,
  borderColor = GLASS_BORDER_COLOR,
  children,
}: GlassSurfaceProps) {
  return (
    <View
      style={[
        { overflow: 'hidden', borderRadius: radius, borderWidth: 1, borderColor },
        style,
      ]}
    >
      <BlurView
        blurTarget={blurTarget}
        intensity={intensity}
        tint="light"
        blurMethod="dimezisBlurViewSdk31Plus"
        style={StyleSheet.absoluteFill}
      />
      <View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: overlayColor }]}
      />
      {children}
    </View>
  );
}