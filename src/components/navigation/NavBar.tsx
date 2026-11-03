import { BlurView, type BlurViewProps } from 'expo-blur';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { NavigationTab, NavigationTabLabel } from './navigationTabs';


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
  isDragging,
}: {
  Icon: NavigationTab['Icon'];
  size: number;
  color: string;
  center?: TabCenter;
  indicatorSize: number;
  indicatorX: SharedValue<number>;
  indicatorY: SharedValue<number>;
  indicatorScale: SharedValue<number>;
  isDragging: SharedValue<boolean>;
}) {
  const maskStyle = useAnimatedStyle(() => {
    if (!center) return { opacity: 0 };

    const diameter = indicatorSize * indicatorScale.get();
    const offsetX = indicatorX.get() - center.x;
    const offsetY = indicatorY.get() - center.y;

    console.log('offsetX:', offsetX, 'offsetY:', offsetY, 'diameter:', diameter, 'isDragging:', isDragging.get());
    return {
      opacity: isDragging.get() ? 1 : 0,
      left: offsetX - diameter / 2,
      top: offsetY - diameter / 2,
      width: diameter,
      height: diameter,
      borderRadius: diameter / 2,
    };
  });

  const iconPositionStyle = useAnimatedStyle(() => {
    if (!center) return { left: 0, top: 0 };

    // Keep the copied icon fixed while its circular clipping window moves.
    return {
      left: indicatorSize * indicatorScale.get() / 2 - (indicatorX.get() - center.x),
      top: indicatorSize * indicatorScale.get() / 2 - (indicatorY.get() - center.y),
    };

    
  });



  return (
    <View
      style={{
        width: indicatorSize,
        height: indicatorSize,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <IconImage Icon={Icon} size={size} color={color} strokeWidth={1.5} />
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
              width: indicatorSize,
              height: indicatorSize,
              alignItems: 'center',
              justifyContent: 'center',
            },
            iconPositionStyle,
          ]}
        >
          <IconImage Icon={Icon} size={size} color="#fff" strokeWidth={1.5} />
        </Animated.View>
      </Animated.View>
    </View>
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
  const activeIndex = tabs.findIndex((tab) => tab.label === activeTab);
  const scanIndex = tabs.findIndex((tab) => tab.label === 'Scan');
  const firstStandardTabIndex = tabs.findIndex((tab) => tab.label !== 'Scan');
  const [tabCenters, setTabCenters] = useState<TabCenter[]>([]);
  const [isScanPressed, setIsScanPressed] = useState(false);
  const tabCentersReady = tabs.every((_, index) => tabCenters[index] !== undefined);
  const indicatorSize = unit(40);
  const scanButtonSize = unit(52);
  const firstTrailSpacing = unit(6);
  const secondTrailSpacing = unit(12);
  const positionX = useSharedValue(0);
  const positionY = useSharedValue(0);
  const dragStartX = useSharedValue(0);
  const isDragging = useSharedValue(false);
  const dragDirection = useSharedValue(0);
  const scanContactProgress = useSharedValue(0);
  const indicatorScale = useSharedValue(1);
  const scanTabRadius = unit(26);

  useEffect(() => {
    if (activeIndex < 0 || !tabCentersReady || isDragging.get()) return;
    const activeCenter = tabCenters[activeIndex];
    if (!activeCenter) return;

    positionX.set(activeCenter.x);
    positionY.set(activeCenter.y);
  }, [activeIndex, isDragging, positionX, positionY, tabCenters, tabCentersReady]);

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
      scanContactProgress.set(withTiming(0, { duration: 160, easing: Easing.out(Easing.cubic) }));
      indicatorScale.set(withTiming(1, { duration: 160, easing: Easing.out(Easing.cubic) }));
      dragDirection.set(0);
    },

    onActivate: () => {
      cancelAnimation(positionX);
      cancelAnimation(positionY);
      dragStartX.set(positionX.get());
      isDragging.set(true);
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
      const scanScale = scanButtonSize / indicatorSize;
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
      positionX.set(withTiming(target.x, {
        duration: 220,
        easing: Easing.out(Easing.cubic),
      }, (finished) => {
        if (finished && nearestIndex !== activeIndex && !event.canceled) {
          scheduleOnRN(setActiveTab, tabs[nearestIndex].label);
        }
      }));
      positionY.set(withTiming(target.y, {
        duration: 220,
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
        paddingVertical: unit(16),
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
            const iconColor = isActive || isScan ? '#fff' : 'rgba(50,58,63,0.5)';
            const tabCenter = tabCenters[index];

            return (
              <Pressable
                key={label}
                accessibilityRole="button"
                accessibilityLabel={label}
                accessibilityState={{ selected: isActive }}
                onPress={() => {
                  if (index === activeIndex) return;
                  const target = tabCenters[index];
                  if (!target) {
                    setActiveTab(label);
                    return;
                  }

                  cancelAnimation(positionX);
                  cancelAnimation(positionY);
                  positionX.set(withTiming(target.x, {
                    duration: 220,
                    easing: Easing.out(Easing.cubic),
                  }, (finished) => {
                    if (finished) scheduleOnRN(setActiveTab, label);
                  }));
                  positionY.set(withTiming(target.y, {
                    duration: 220,
                    easing: Easing.out(Easing.cubic),
                  }));
                }}
                onPressIn={() => {
                  if (isScan) setIsScanPressed(true);
                }}
                onPressOut={() => {
                  if (isScan) setIsScanPressed(false);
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
                  <View
                    style={{
                      width: scanButtonSize,
                      height: scanButtonSize,
                      borderRadius: scanButtonSize / 2,
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    <AnimatedLinearGradient
                      style={{
                        ...StyleSheet.absoluteFill,
                        borderRadius: scanButtonSize / 2,
                        borderWidth: 1,
                        borderColor: 'rgba(0,127,218,0.12)',
                        backgroundImage: 'linear-gradient(to bottom right, #0178cf 6%, rgba(0,127,218,0.08) 40%)',
                      }}
                    />
                    <View
                      style={[
                        StyleSheet.absoluteFill,
                        {
                          borderRadius: scanButtonSize / 2,
                          backgroundColor: '#003870',
                          opacity: isActive || isScanPressed ? 1 : 0,
                        },
                      ]}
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
                    <IconImage Icon={Icon} size={iconSize} color={iconColor} />
                  </View>
                ) : (
                  <IconWithOverlapMask
                    Icon={Icon}
                    size={iconSize}
                    color={iconColor}
                    center={tabCenter}
                    indicatorSize={indicatorSize}
                    indicatorX={positionX}
                    indicatorY={positionY}
                    indicatorScale={indicatorScale}
                    isDragging={isDragging}
                  />
                )}
                <Text
                  numberOfLines={1}
                  style={{ fontSize: unit(8), letterSpacing: unit(1) }}
                  className={`text-center font-[sans-serif-condensed] font-medium uppercase leading-[10px] ${isActive ? 'text-[#323a3f]' : 'text-[rgba(50,58,63,0.5)]'
                    }`}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </BlurView>
      </GestureDetector>
    </Animated.View>
  );
}