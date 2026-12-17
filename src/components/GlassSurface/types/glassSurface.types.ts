import type { BlurViewProps } from 'expo-blur';
import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export type GlassSurfaceProps = {
  blurTarget: BlurViewProps['blurTarget'];
  radius: number;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  overlayColor?: string;
  borderColor?: string;
  children?: ReactNode;
};