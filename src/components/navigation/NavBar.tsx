import { BlurView, type BlurViewProps } from 'expo-blur';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  useDerivedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type DerivedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NavigationTab, NavigationTabLabel } from './navigationTabs';

const SETTLE_MS = 160;
const GROW_MAX = 1.25;
const GROW_RANGE_FACTOR = 1.5;

type NavBarProps = {
  tabs: readonly NavigationTab[];
  unit: (value: number) => number;
  mapBlurTarget?: BlurViewProps['blurTarget'];
  activeTab: NavigationTabLabel | '';
  setActiveTab: (tab: NavigationTabLabel) => void;
  visible?: boolean;
}

const AnimatedLinearGradient = Animated.createAnimatedComponent(View);

type TabCenter = { x: number; y: number };

function IconImage({
  Icon,
  size,
  color = '#323a3f',
  strokeWidth = 1.7,
}: {
  Icon: NavigationTab['Icon'];
  size: number;
  color?: string;
  strokeWidth?: number;
}) {
  return <Icon size={size} color={color} strokeWidth={strokeWidth} />;
}

function IconWithOverlapMask({
  Icon,
  size,
  color,
  center,
  indicatorSize,
  indicatorX,
  indicatorY,
  indicatorScale,
  tabScale,
  containerSize = indicatorSize,
  fixedDiameter,
  strokeWidth = 1.5,
  forceWhite,
}: {
  Icon: NavigationTab['Icon'];
  size: number;
  color: string;
  center?: TabCenter;
  indicatorSize: number;
  indicatorX: SharedValue<number>;
  indicatorY: SharedValue<number>;
  indicatorScale: SharedValue<number>;
  tabScale: DerivedValue<number>;
  containerSize?: number;
  fixedDiameter?: number;
  strokeWidth?: number;
  forceWhite?: SharedValue<number>;
}) {
  const maskStyle = useAnimatedStyle(() => {
    if (!center) return { opacity: 0 };

    const s = tabScale.get();
    const half = containerSize / 2;
    const diameter = fixedDiameter ?? indicatorSize * indicatorScale.get();
    const localDiameter = diameter / s;
    const localLeft = half + (indicatorX.get() - center.x) / s - localDiameter / 2;
    const localTop = half + (indicatorY.get() - center.y) / s - localDiameter / 2;

    return {
      opacity: 1,
      left: localLeft,
      top: localTop,
      width: localDiameter,
      height: localDiameter,
      borderRadius: localDiameter / 2,
    };
  });

  const iconPositionStyle = useAnimatedStyle(() => {
    if (!center) return { left: 0, top: 0 };

    const s = tabScale.get();
    const half = containerSize / 2;
    const diameter = fixedDiameter ?? indicatorSize * indicatorScale.get();
    const localDiameter = diameter / s;
    const localLeft = half + (indicatorX.get() - center.x) / s - localDiameter / 2;
    const localTop = half + (indicatorY.get() - center.y) / s - localDiameter / 2;

    return {
      left: -localLeft,
      top: -localTop,
    };
  });

  const forceWhiteStyle = useAnimatedStyle(() => ({
    opacity: forceWhite?.get() ?? 0,
  }));

  return (
    <View
      style={{
        width: containerSize,
        height: containerSize,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <IconImage Icon={Icon} size={size} color={color} strokeWidth={strokeWidth} />
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            overflow: 'hidden',
            zIndex: 1,
          },
          maskStyle,
        ]}
      >
        <Animated.View
          style={[
            {
              position: 'absolute',
              width: containerSize,
              height: containerSize,
              alignItems: 'center',
              justifyContent: 'center',
            },
            iconPositionStyle,
          ]}
        >
          <IconImage Icon={Icon} size={size} color="#fff" strokeWidth={strokeWidth} />
        </Animated.View>
      </Animated.View>
      {forceWhite && (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 2,
            },
            forceWhiteStyle,
          ]}
        >
          <IconImage Icon={Icon} size={size} color="#fff" strokeWidth={strokeWidth} />
        </Animated.View>
      )}
    </View>
  );
}

function GrowTab({
  center,
  indicatorSize,
  indicatorX,
  growMix,
  gap,
  children,
}: {
  center?: TabCenter;
  indicatorSize: number;
  indicatorX: SharedValue<number>;
  growMix: SharedValue<number>;
  gap: number;
  children: (tabScale: DerivedValue<number>) => ReactNode;
}) {
  const growRange = indicatorSize * GROW_RANGE_FACTOR;
  const tabScale = useDerivedValue(() => {
    if (!center) return 1;

    const progress = Math.max(
      0,
      Math.min(1, 1 - Math.abs(indicatorX.get() - center.x) / growRange),
    );
    return 1 + (GROW_MAX - 1) * progress * growMix.get();
  });
  const growStyle = useAnimatedStyle(() => ({
    transform: [{ scale: tabScale.get() }],
  }));

  return (
    <Animated.View
      style={[
        {
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap,
          transformOrigin: ['50%', indicatorSize / 2, 0],
        },
        growStyle,
      ]}
    >
      {children(tabScale)}
    </Animated.View>
  );
}

function GrowLabel({
  label,
  center,
  indicatorX,
  growMix,
  growMax,
  range,
  fontSize,
  letterSpacing,
  isActive,
}: {
  label: NavigationTabLabel;
  center?: TabCenter;
  indicatorX: SharedValue<number>;
  growMix: SharedValue<number>;
  growMax: number;
  range: number;
  fontSize: number;
  letterSpacing: number;
  isActive: boolean;
}) {
  const scale = useDerivedValue(() => {
    if (!center) return 1;

    const progress = Math.max(
      0,
      Math.min(1, 1 - Math.abs(indicatorX.get() - center.x) / range),
    );
    return 1 + (growMax - 1) * progress * growMix.get();
  });
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  return (
    <Animated.View
      style={[
        {
          alignSelf: 'center',
          transformOrigin: ['50%', '50%', 0],
        },
        animatedStyle,
      ]}
    >
      <Text
        numberOfLines={1}
        style={{ fontSize, letterSpacing }}
        className={`text-center font-[sans-serif-condensed] font-medium uppercase leading-[10px] ${isActive ? 'text-[#323a3f]' : 'text-[rgba(50,58,63,0.5)]'
          }`}
      >
        {label}
      </Text>
    </Animated.View>
  );
}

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
  const [tabCenters, setTabCenters] = useState<TabCenter[]>([]);
  const [isScanPressed, setIsScanPressed] = useState(false);
  const tabCentersReady = tabs.every((_, index) => tabCenters[index] !== undefined);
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

  const scanContactFillStyle = useAnimatedStyle(() => {
    const diameter = scanButtonSize * scanContactProgress.get();

    return {
      left: (scanButtonSize - diameter) / 2,
      top: (scanButtonSize - diameter) / 2,
      width: diameter,
      height: diameter,
      borderRadius: diameter / 2,
      opacity: scanContactProgress.get(),
    };
  });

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

  const panGesture = usePanGesture({
    activeOffsetX: [-6, 6],
    failOffsetY: [-16, 16],

    onFinalize: () => {
      dragDirection.set(0);
    },

    onActivate: () => {
      cancelAnimation(positionX);
      cancelAnimation(positionY);
      dragStartX.set(positionX.get());
      isDragging.set(true);
      growMix.set(withTiming(1, {
        duration: SETTLE_MS,
        easing: Easing.out(Easing.cubic),
      }));
    },
    onUpdate: (event) => {
      const positions = tabCenters;
      if (!tabCentersReady) return;
      const minX = positions[0].x;
      const maxX = positions[positions.length - 1].x;
      const nextX = Math.max(minX, Math.min(maxX, dragStartX.get() + event.translationX));
      const previousX = positionX.get();
      if (nextX !== previousX) dragDirection.set(nextX > previousX ? 1 : -1);
      positionX.set(nextX);

      const scanCenter = positions[scanIndex];
      const firstStandardCenter = positions[firstStandardTabIndex];
      const contactDistance = scanCenter ? Math.abs(nextX - scanCenter.x) : Number.POSITIVE_INFINITY;
      const contactRange = scanTabRadius + indicatorSize / 2;
      const contactProgress = Math.max(0, Math.min(1, 1 - contactDistance / contactRange));
      const nextScale = 1 + (scanScale - 1) * contactProgress;

      scanContactProgress.set(contactProgress);
      indicatorScale.set(nextScale);
      if (scanCenter && firstStandardCenter) {
        positionY.set(
          firstStandardCenter.y + (scanCenter.y - firstStandardCenter.y) * contactProgress,
        );
      }
    },
    onDeactivate: (event) => {
      isDragging.set(false);
      growMix.set(withTiming(0, {
        duration: SETTLE_MS,
        easing: Easing.out(Easing.cubic),
      }));
      const positions = tabCenters;
      if (activeIndex < 0 || !tabCentersReady) return;

      let nearestIndex = activeIndex;
      let nearestDistance = Number.POSITIVE_INFINITY;
      positions.forEach((center, index) => {
        const distance = Math.abs(center.x - positionX.get());
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      });

      if (event.canceled) nearestIndex = activeIndex;
      const target = positions[nearestIndex];
      const toScan = nearestIndex === scanIndex;
      indicatorScale.set(withTiming(toScan ? scanScale : 1, {
        duration: SETTLE_MS,
        easing: Easing.out(Easing.cubic),
      }));
      scanContactProgress.set(withTiming(toScan ? 1 : 0, {
        duration: SETTLE_MS,
        easing: Easing.out(Easing.cubic),
      }));
      positionX.set(withTiming(target.x, {
        duration: SETTLE_MS,
        easing: Easing.out(Easing.cubic),
      }, (finished) => {
        if (finished && nearestIndex !== activeIndex && !event.canceled) {
          scheduleOnRN(setActiveTab, tabs[nearestIndex].label);
        }
      }));
      positionY.set(withTiming(target.y, {
        duration: SETTLE_MS,
        easing: Easing.out(Easing.cubic),
      }));
    },
  });

  return (
    <Animated.View
      pointerEvents={visible ? 'auto' : 'none'}
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: unit(16),
        paddingTop: unit(16),
        paddingBottom: bottomPad,
        display: visible ? 'flex' : 'none',
      }}
    >
      <GestureDetector gesture={panGesture}>

        <BlurView
          blurTarget={mapBlurTarget}
          intensity={30}
          tint="light"
          blurMethod="dimezisBlurViewSdk31Plus"
          style={{
            flexDirection: 'row',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            borderWidth: 1,
            borderColor: 'rgba(50,58,63,0.08)',
            backgroundColor: 'rgba(165, 224, 233, 0.12)',
            borderRadius: unit(1000),
            height: unit(96),
            paddingTop: unit(8),
            paddingBottom: unit(20),
            paddingHorizontal: unit(34),
            overflow: 'hidden',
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
                backgroundColor: '#003870',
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
                backgroundColor: '#003870',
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
                backgroundColor: '#003870',
                zIndex: 1,
              },
              indicatorStyle,
            ]}
          />

          {tabs.map(({ label, Icon }, index) => {
            const isActive = activeTab === label;
            const isScan = label === 'Scan';
            const iconSize = unit(isScan ? 22 : 19);
            const iconColor = isActive || isScan ? '#323A3F' : 'rgba(50,58,63,0.5)';
            const baseIconColor = isScan ? iconColor : 'rgba(50,58,63,0.5)';
            const tabCenter = tabCenters[index];
            const tabLabel = (
              <Text
                numberOfLines={1}
                style={{ fontSize: unit(8), letterSpacing: unit(1) }}
                className={`text-center font-[sans-serif-condensed] font-medium uppercase leading-[10px] ${isActive ? 'text-[#323a3f]' : 'text-[rgba(50,58,63,0.5)]'
                  }`}
              >
                {label}
              </Text>
            );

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
                onLayout={(event) => {
                  const center = {
                    x: event.nativeEvent.layout.x + event.nativeEvent.layout.width / 2,
                    y: event.nativeEvent.layout.y + (isScan ? unit(26) : unit(20)),
                  };
                  setTabCenters((current) => {
                    if (current[index]?.x === center.x && current[index]?.y === center.y) return current;
                    const next = [...current];
                    next[index] = center;
                    return next;
                  });
                }}
                style={{
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: unit(4),
                  minWidth: unit(isScan ? 52 : 40),
                  zIndex: 2,
                }}
              >
                {isScan ? (
                  <>
                    <View
                      style={{
                        width: scanButtonSize,
                        height: scanButtonSize,
                        borderRadius: scanButtonSize / 2,
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderWidth: 1,
                        borderColor: 'rgba(0,127,218,0.12)',
                        // overflow: 'hidden',
                      }}
                    >
                      <AnimatedLinearGradient
                        style={{
                          ...StyleSheet.absoluteFill,
                          borderRadius: scanButtonSize / 2,
                          backgroundImage: 'linear-gradient(to bottom,  rgba(0, 127, 218, 0.73) 6%, rgba(0,127,218,0.12) 35.5%)',
                        }}
                      />
                      <Animated.View
                        pointerEvents="none"
                        style={[
                          {
                            position: 'absolute',
                            backgroundColor: '#003870',
                          },
                          scanContactFillStyle,
                        ]}
                      />
                      <IconWithOverlapMask
                        Icon={Icon}
                        size={iconSize}
                        color={baseIconColor}
                        center={tabCenters[scanIndex]}
                        indicatorSize={indicatorSize}
                        indicatorX={positionX}
                        indicatorY={positionY}
                        indicatorScale={indicatorScale}
                        tabScale={scanTabScale}
                        containerSize={scanButtonSize}
                        fixedDiameter={indicatorSize}
                        strokeWidth={1.7}
                        forceWhite={scanPressedMix}
                      />
                    </View>
                    <GrowLabel
                      label={label}
                      center={tabCenters[scanIndex]}
                      indicatorX={positionX}
                      growMix={growMix}
                      growMax={GROW_MAX}
                      range={scanLabelGrowRange}
                      fontSize={unit(8)}
                      letterSpacing={unit(1)}
                      isActive={isActive}
                    />
                  </>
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
                        {tabLabel}
                      </>
                    )}
                  </GrowTab>
                )}
              </Pressable>
            );
          })}
        </BlurView>
      </GestureDetector>
    </Animated.View>
  );
}