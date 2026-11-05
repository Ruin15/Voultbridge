import { BlurView } from 'expo-blur';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  useDerivedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import GrowTab from './components/GrowTab';
import IconWithOverlapMask from './components/IconWithOverlapMask';
import ScanTab from './components/ScanTab';
import useNavBarGesture from './hooks/useNavBarGesture';
import useTabCenters from './hooks/useTabCenters';
import {
  GROW_MAX,
  NAV_BAR_COLORS,
  SETTLE_MS,
} from './constants/navBar.constants';
import type { NavBarProps } from './types/navBar.types';

export default function NavBar({
  tabs,
  unit,
  mapBlurTarget,
  activeTab,
  setActiveTab,
  visible = true,
}: NavBarProps) {
  const insets = useSafeAreaInsets();
  const activeIndex = tabs.findIndex((tab) => tab.label === activeTab);
  const scanIndex = tabs.findIndex((tab) => tab.label === 'Scan');
  const firstStandardTabIndex = tabs.findIndex((tab) => tab.label !== 'Scan');
  const { tabCenters, tabCentersReady, handleLayout } = useTabCenters(tabs, unit);
  const [, setIsScanPressed] = useState(false);
  const indicatorSize = unit(40);
  const scanButtonSize = unit(52);
  const bottomPad = Math.max(unit(16), insets.bottom);
  const scanScale = scanButtonSize / indicatorSize;
  const firstTrailSpacing = unit(6);
  const secondTrailSpacing = unit(12);
  const positionX = useSharedValue(0);
  const positionY = useSharedValue(0);
  const dragStartX = useSharedValue(0);
  const isDragging = useSharedValue(false);
  const dragDirection = useSharedValue(0);
  const growMix = useSharedValue(0);
  const scanContactProgress = useSharedValue(0);
  const scanPressedMix = useSharedValue(0);
  const indicatorScale = useSharedValue(1);
  const scanTabScale = useDerivedValue(() => 1);
  const scanTabRadius = unit(26);

  const scanLabelGrowRange = indicatorSize * 2;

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

  const indicatorStyle = useAnimatedStyle(() => ({
    opacity: tabCentersReady ? 1 : 0,
    left: positionX.get() - (indicatorSize * indicatorScale.get()) / 2,
    top: positionY.get() - (indicatorSize * indicatorScale.get()) / 2,
    width: indicatorSize * indicatorScale.get(),
    height: indicatorSize * indicatorScale.get(),
    borderRadius: (indicatorSize * indicatorScale.get()) / 2,
  }));

  const firstTrailStyle = useAnimatedStyle(() => {
    const diameter = indicatorSize * indicatorScale.get();
    const opacity = isDragging.get() ? 0.12 : 0;

    return {
      opacity,
      left: positionX.get() - diameter / 2 - dragDirection.get() * firstTrailSpacing,
      top: positionY.get() - diameter / 2,
      width: diameter,
      height: diameter,
      borderRadius: diameter / 2,
    };
  });

  const secondTrailStyle = useAnimatedStyle(() => {
    const diameter = indicatorSize * indicatorScale.get();
    const opacity = isDragging.get() ? 0.06 : 0;

    return {
      opacity,
      left: positionX.get() - diameter / 2 - dragDirection.get() * secondTrailSpacing,
      top: positionY.get() - diameter / 2,
      width: diameter,
      height: diameter,
      borderRadius: diameter / 2,
    };
  });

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
        paddingHorizontal: unit(16),
        paddingTop: unit(16),
        paddingBottom: bottomPad,
        display: visible ? 'flex' : 'none',
      }}
    >
      <GestureDetector gesture={panGesture}>

        <View 
        style={{ 
          height: unit(80), 
          overflow: 'visible', 
           }}>

        <BlurView
           blurTarget={mapBlurTarget}
          intensity={30}
          tint="light"
          blurMethod="dimezisBlurViewSdk31Plus"
          style={[
            {
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
              borderWidth: 1,
              borderColor: 'rgba(50,58,63,0.08)',
              borderRadius: unit(1000),
            },
          ]}
          />
      

        <View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: unit(96),          
            flexDirection: 'row',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            paddingBottom: unit(20),
            paddingHorizontal: unit(34),
            overflow: 'visible',
          }}
        >
      
           <Animated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                left: 0,
                top: 0,
                width: indicatorSize,
                height: indicatorSize,
                borderRadius: indicatorSize / 2,
                backgroundColor: NAV_BAR_COLORS.indicator,
                zIndex: 1,
              },
              secondTrailStyle,
            ]}
          />

          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                left: 0,
                top: 0,
                width: indicatorSize,
                height: indicatorSize,
                borderRadius: indicatorSize / 2,
                backgroundColor: NAV_BAR_COLORS.indicator,
                zIndex: 1,
              },
              firstTrailStyle,
            ]}
          />

          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                left: 0,
                top: 0,
                width: indicatorSize,
                height: indicatorSize,
                borderRadius: indicatorSize / 2,
                backgroundColor: NAV_BAR_COLORS.indicator,
                zIndex: 1,
              },
              indicatorStyle,
            ]}
          />

          {tabs.map(({ label, Icon }, index) => {
            const isActive = activeTab === label;
            const isScan = label === 'Scan';
            const iconSize = unit(isScan ? 22 : 19);
            const iconColor = isActive || isScan ? NAV_BAR_COLORS.icon : NAV_BAR_COLORS.muted;
            const baseIconColor = isScan ? iconColor : NAV_BAR_COLORS.muted;
            const tabCenter = tabCenters[index];
            return (
              <Pressable
                key={label}
                accessibilityRole="button"
                accessibilityLabel={label}
                accessibilityState={{ selected: isActive }}
                onPress={() => {
                  if (index === activeIndex) return;
                  const toScan = index === scanIndex;
                  indicatorScale.set(withTiming(toScan ? scanScale : 1, {
                    duration: SETTLE_MS,
                    easing: Easing.out(Easing.cubic),
                  }));
                  scanContactProgress.set(withTiming(toScan ? 1 : 0, {
                    duration: SETTLE_MS,
                    easing: Easing.out(Easing.cubic),
                  }));
                  const target = tabCenters[index];
                  if (!target) {
                    setActiveTab(label);
                    return;
                  }

                  cancelAnimation(positionX);
                  cancelAnimation(positionY);
                  positionX.set(withTiming(target.x, {
                    duration: SETTLE_MS,
                    easing: Easing.out(Easing.cubic),
                  }, (finished) => {
                    if (finished) scheduleOnRN(setActiveTab, label);
                  }));
                  positionY.set(withTiming(target.y, {
                    duration: SETTLE_MS,
                    easing: Easing.out(Easing.cubic),
                  }));
                }}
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
                  gap: unit(4),
                  minWidth: unit(isScan ? 52 : 40),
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
                    gap={unit(4)}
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
                          className="text-center font-[sans-serif-condensed] font-medium uppercase leading-[10px]"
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