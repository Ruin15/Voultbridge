import { FONT_CLASSES } from '@/constants/fonts';
import { useFontsContext } from '@/context/FontsContext';
import { BlurView } from 'expo-blur';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import GrowTab from './components/GrowTab';
import BarBorder from './components/BarBorder';
import IconWithOverlapMask from './components/IconWithOverlapMask';
import NavBarIndicator from './components/NavBarIndicator';
import ScanTab from './components/ScanTab';
import useNavBarGesture from './hooks/useNavBarGesture';
import useIndicatorPressedAnimation from './hooks/useIndicatorPressedAnimation';
import useTabCenters from './hooks/useTabCenters';
import { getNavBarLayout } from './helpers/navBarLayout';
import useNavigationMetrics from '../../../context/NavigationMetricsContext/useNavigationMetrics';
import {
  GROW_MAX,
  NAV_BAR_COLORS,
  SCAN_ICON_BASE,
  SETTLE_MS,
} from './constants/navBar.constants';
import { STATION_TAB_EDGE_INSET } from '../../../constants/station.constants';
import type { NavBarProps } from './types/navBar.types';

export default function NavBar({
  tabs,
  unit,
  mapBlurTarget,
  activeTab,
  setActiveTab,
  visible = true,
}: NavBarProps) {
  const { fontsLoaded } = useFontsContext();
  const insets = useSafeAreaInsets();
  const { setTabBarHeight } = useNavigationMetrics();
  const activeIndex = tabs.findIndex((tab) => tab.label === activeTab);
  const scanIndex = tabs.findIndex((tab) => tab.label === 'Scan');
  const firstStandardTabIndex = tabs.findIndex((tab) => tab.label !== 'Scan');
  const [barW, setBarW] = useState(0);
  const [, setIsScanPressed] = useState(false);
  const indicatorSize = unit(40);
  const tabGap = unit(4);
  const labelLineHeight = 10;
  const navBarLayout = getNavBarLayout(unit, {
    iconContainer: indicatorSize,
    glyphSize: unit(19),
    gap: tabGap,
    labelLineHeight,
  });
  const scanButtonSize = navBarLayout.scanButtonSize;
  const { tabCenters, tabCentersReady, handleLayout } = useTabCenters(
    tabs,
    unit,
    scanButtonSize,
  );
  const bottomPad = Math.max(unit(16), insets.bottom);
  const scanScale = scanButtonSize / indicatorSize;
  const firstTrailSpacing = unit(6);
  const secondTrailSpacing = unit(12);
  const positionX = useSharedValue(0);
  const positionY = useSharedValue(0);
  const dragStartX = useSharedValue(0);
  const isDragging = useSharedValue(false);
  const dragDirection = useSharedValue(0);
  const trailMix = useSharedValue(0);
  const growMix = useSharedValue(0);
  const scanContactProgress = useSharedValue(0);
  const scanPressedMix = useSharedValue(0);
  const indicatorScale = useSharedValue(1);
  const scanTabScale = useDerivedValue(() => 1);
  const scanTabRadius = scanButtonSize / 2;

  const scanLabelGrowRange = indicatorSize * 2;
  const scanCenter = tabCenters[scanIndex];
  const animateToTab = useIndicatorPressedAnimation({
    tabs,
    tabCenters,
    activeIndex,
    scanIndex,
    scanScale,
    setActiveTab,
    positionX,
    positionY,
    indicatorScale,
    scanContactProgress,
    trailMix,
  });

  useEffect(() => {
    if (activeIndex < 0 || !tabCentersReady || isDragging.get()) return;
    const activeCenter = tabCenters[activeIndex];
    if (!activeCenter) return;

    positionX.set(activeCenter.x);
    positionY.set(activeCenter.y);
    const isScanActive = activeIndex === scanIndex;
    indicatorScale.set(isScanActive ? scanScale : 1);
    scanContactProgress.set(isScanActive ? 1 : 0);
  }, [
    activeIndex,
    indicatorScale,
    isDragging,
    positionX,
    positionY,
    scanContactProgress,
    scanIndex,
    scanScale,
    tabCenters,
    tabCentersReady,
  ]);

  const panGesture = useNavBarGesture({
    tabs,
    tabCenters,
    tabCentersReady,
    activeIndex,
    scanIndex,
    firstStandardTabIndex,
    setActiveTab,
    indicatorSize,
    scanButtonSize,
    scanTabRadius,
    scanScale,
    positionX,
    positionY,
    dragStartX,
    isDragging,
    dragDirection,
    scanContactProgress,
    indicatorScale,
    growMix,
  });

  return (
    <Animated.View
      pointerEvents={visible ? 'auto' : 'none'}
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: unit(16),
        paddingHorizontal: unit(STATION_TAB_EDGE_INSET),
        paddingBottom: bottomPad,
        display: visible ? 'flex' : 'none',
      }}
    >
      <GestureDetector gesture={panGesture}>
        <View
          onLayout={(event) => {
            setBarW(event.nativeEvent.layout.width);
            setTabBarHeight(
              visible
                ? event.nativeEvent.layout.height +
                  unit(16) +
                  Math.max(0, unit(16) - insets.bottom)
                : 0,
            );
          }}
          style={{
            height: navBarLayout.barH + navBarLayout.overhang,
            overflow: 'visible',
          }}
        >

        <BlurView
           blurTarget={mapBlurTarget}
          intensity={1500}
          tint="light"
          blurMethod="dimezisBlurViewSdk31Plus"
          style={[
            StyleSheet.absoluteFill,
            {
              left: 0,
              right: 0,
              bottom: 0,
              top: navBarLayout.overhang,
              borderRadius: unit(1000),
            },
          ]}
          />
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: navBarLayout.overhang,
            height: navBarLayout.barH,
          }}
        >
          <BarBorder
            width={barW}
            height={navBarLayout.barH}
            cx={scanCenter?.x ?? 0}
            cy={scanCenter ? scanCenter.y - navBarLayout.overhang : 0}
            gapR={scanCenter ? scanButtonSize / 2 + unit(3) : 0}
            color="rgba(50,58,63,0.08)"
          />
        </View>

        <View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: navBarLayout.barH + navBarLayout.overhang,
            flexDirection: 'row',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            paddingBottom: navBarLayout.pad,
            paddingHorizontal: unit(34),
            overflow: 'visible',
          }}
        >
      
          <NavBarIndicator
            positionX={positionX}
            positionY={positionY}
            indicatorScale={indicatorScale}
            isDragging={isDragging}
            trailMix={trailMix}
            indicatorSize={indicatorSize}
            tabCentersReady={tabCentersReady}
            firstTrailSpacing={firstTrailSpacing}
            secondTrailSpacing={secondTrailSpacing}
            color={NAV_BAR_COLORS.indicator}
          />

          {tabs.map(({ label, Icon }, index) => {
            const isActive = activeTab === label;
            const isScan = label === 'Scan';
            const iconSize = unit(isScan ? SCAN_ICON_BASE : 19);
            const iconColor = isActive || isScan ? NAV_BAR_COLORS.icon : NAV_BAR_COLORS.muted;
            const baseIconColor = isScan ? iconColor : NAV_BAR_COLORS.muted;
            const tabCenter = tabCenters[index];
            return (
              <Pressable
                key={label}
                accessibilityRole="button"
                accessibilityLabel={label}
                accessibilityState={{ selected: isActive }}
                onPress={() => animateToTab(index)}
                onPressIn={() => {
                  if (isScan) {
                    setIsScanPressed(true);
                    scanPressedMix.set(withTiming(1, {
                      duration: SETTLE_MS,
                      easing: Easing.out(Easing.cubic),
                    }));
                  }
                }}
                onPressOut={() => {
                  if (isScan) {
                    setIsScanPressed(false);
                    scanPressedMix.set(withTiming(0, {
                      duration: SETTLE_MS,
                      easing: Easing.out(Easing.cubic),
                    }));
                  }
                }}
                onLayout={handleLayout(index, isScan)}
                style={{
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: tabGap,
                  minWidth: isScan ? scanButtonSize : unit(40),
                  zIndex: 2,
                }}
              >
                {isScan ? (
                  <ScanTab
                    Icon={Icon}
                    label={label}
                    size={iconSize}
                    color={baseIconColor}
                    center={tabCenters[scanIndex]}
                    indicatorSize={indicatorSize}
                    indicatorX={positionX}
                    indicatorY={positionY}
                    indicatorScale={indicatorScale}
                    scanTabScale={scanTabScale}
                    scanButtonSize={scanButtonSize}
                    scanContactProgress={scanContactProgress}
                    scanPressedMix={scanPressedMix}
                    growMix={growMix}
                    growMax={GROW_MAX}
                    labelGrowRange={scanLabelGrowRange}
                    labelFontSize={unit(8)}
                    labelLetterSpacing={unit(1)}
                    isActive={isActive}
                  />
                ) : (
                  <GrowTab
                    center={tabCenter}
                    indicatorSize={indicatorSize}
                    indicatorX={positionX}
                    growMix={growMix}
                    gap={tabGap}
                  >
                    {(tabScale) => (
                      <>
                        <IconWithOverlapMask
                          Icon={Icon}
                          size={iconSize}
                          color={baseIconColor}
                          center={tabCenter}
                          indicatorSize={indicatorSize}
                          indicatorX={positionX}
                          indicatorY={positionY}
                          indicatorScale={indicatorScale}
                          tabScale={tabScale}
                        />
                        <Text
                          numberOfLines={1}
                          style={{
                            fontSize: unit(8),
                            letterSpacing: unit(1),
                            color: isActive ? NAV_BAR_COLORS.icon : NAV_BAR_COLORS.muted,
                          }}
                          className={`text-center uppercase leading-[10px] ${
                            fontsLoaded ? FONT_CLASSES.primaryDisplay : ''
                          }`}
                        >
                          {label}
                        </Text>
                      </>
                    )}
                  </GrowTab>
                )}
              </Pressable>
            );
          })}

    </View>
        </View>

      </GestureDetector>
    </Animated.View>
  );
}