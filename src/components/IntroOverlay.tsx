import { StatusBar } from 'expo-status-bar';
import * as NavigationBar from 'expo-navigation-bar';
import * as SplashScreen from 'expo-splash-screen';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import Logo from '../../assets/voltbridge/Logo.svg';

const BG = '#001829';
const LOGO_W = 200;
const LOGO_H = 75;

const Glow = memo(function Glow({ width, height }: { width: number; height: number }) {
  const glows = [
    { id: 'g1', cx: width * -0.05, cy: height * 0.2, r: width * 0.5, color: '#2F8FD0', o: 0.3 },
    { id: 'g4', cx: width * 1.0, cy: height * 0.92, r: width * 0.5, color: '#2FB87A', o: 0.28 },
  ];
  return (
    <Svg width={width} height={height}>
      <Defs>
        {glows.map((g) => (
          <RadialGradient key={g.id} id={g.id} cx={g.cx} cy={g.cy} r={g.r} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={g.color} stopOpacity={g.o} />
            <Stop offset="0.5" stopColor={g.color} stopOpacity={g.o * 0.35} />
            <Stop offset="1" stopColor={g.color} stopOpacity={0} />
          </RadialGradient>
        ))}
      </Defs>
      {glows.map((g) => (
        <Rect key={g.id} width={width} height={height} fill={`url(#${g.id})`} />
      ))}
    </Svg>
  );
});

export default function IntroOverlay({ onDone }: { onDone: () => void }) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [barsHidden, setBarsHidden] = useState(true);
  const glow = useSharedValue(0);
  const logo = useSharedValue(0);
  const root = useSharedValue(1);
  const started = useRef(false);

  // Immersive sa Android
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    NavigationBar.setVisibilityAsync('hidden').catch(() => {});
    return () => {
      NavigationBar.setVisibilityAsync('visible').catch(() => {});
    };
  }, []);

  // Hold -> ibalik ang bars (natabunan pa sang overlay) -> fade out -> onDone
  const finish = useCallback(() => {
    setTimeout(() => {
      setBarsHidden(false);
      if (Platform.OS === 'android') NavigationBar.setVisibilityAsync('visible').catch(() => {});
      setTimeout(() => {
        root.value = withTiming(0, { duration: 300, easing: Easing.out(Easing.quad) }, (done) => {
          if (done) runOnJS(onDone)();
        });
      }, 120);
    }, 500);
  }, [onDone]);

  useEffect(() => {
    if (!size || started.current) return;
    started.current = true;

    requestAnimationFrame(() =>
      requestAnimationFrame(async () => {
        await SplashScreen.hideAsync();
        glow.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.quad) });
        logo.value = withDelay(
          100,
          withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) }, (finished) => {
            if (finished) runOnJS(finish)();
          })
        );
      })
    );
  }, [size, finish]);

  const rootStyle = useAnimatedStyle(() => ({ opacity: root.value }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));
  const logoStyle = useAnimatedStyle(() => ({
    opacity: logo.value,
    transform: [{ scale: interpolate(logo.value, [0, 1], [0.9, 1]) }],
  }));

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: BG, zIndex: 9999, elevation: 9999, justifyContent: 'center', alignItems: 'center' },
        rootStyle,
      ]}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setSize((p) => (p && p.width === width && p.height === height ? p : { width, height }));
      }}
    >
      <StatusBar hidden={barsHidden} />

      {size && (
        <Animated.View
          style={[StyleSheet.absoluteFill, glowStyle]}
          pointerEvents="none"
          renderToHardwareTextureAndroid
        >
          <Glow width={size.width} height={size.height} />
        </Animated.View>
      )}

      <Animated.View style={logoStyle} renderToHardwareTextureAndroid>
        <Logo width={LOGO_W} height={LOGO_H} />
      </Animated.View>
    </Animated.View>
  );
}