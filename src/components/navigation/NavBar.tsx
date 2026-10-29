import { BlurView, type BlurViewProps } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Inbox,
  MapPin,
  QrCode,
  UserRound,
  Zap,
} from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

type NavBarProps = {
  unit: (value: number) => number;
  mapBlurTarget?: BlurViewProps['blurTarget'];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  visible?: boolean;
}

const tabs = [
  { label: 'Stations', Icon: MapPin },
  { label: 'Sessions', Icon: Zap },
  { label: 'Scan', Icon: QrCode },
  { label: 'Inbox', Icon: Inbox },
  { label: 'Account', Icon: UserRound },
];

// ethier i make this into component for reuse or destroy this existing code
function IconImage({
  Icon,
  size,
  color = '#323a3f',
  strokeWidth = 1.7,
}: {
  Icon: typeof MapPin;
  size: number;
  color?: string;
  strokeWidth?: number;
}) {
  return <Icon size={size} color={color} strokeWidth={strokeWidth} />;
}

export default function NavBar({
  unit,
  mapBlurTarget,
  activeTab,
  setActiveTab,
  visible = true,
}: NavBarProps) {
  const activeIndex = tabs.findIndex((tab) => tab.label === activeTab);
  const [tabCenters, setTabCenters] = useState<{ x: number; y: number }[]>([]);
  const [isScanPressed, setIsScanPressed] = useState(false);
  const tabCentersReady = tabCenters.length === tabs.length;
  const indicatorOffset = unit(20);
  const positionX = useSharedValue(0);
  const positionY = useSharedValue(0);
  const dragStartX = useSharedValue(0);
  const isDragging = useSharedValue(false);
  const hasInitializedHighlight = useRef(false);

  useEffect(() => {
    if (activeIndex < 0 || !tabCentersReady || hasInitializedHighlight.current) return;
    const activeCenter = tabCenters[activeIndex];
    if (!activeCenter || isDragging.get()) return;

    positionX.set(activeCenter.x);
    positionY.set(activeCenter.y);
    hasInitializedHighlight.current = true;
  }, [activeIndex, isDragging, positionX, positionY, tabCenters, tabCentersReady]);

  const indicatorStyle = useAnimatedStyle(() => ({
    opacity: tabCentersReady ? 1 : 0,
    transform: [
      { translateX: positionX.get() - indicatorOffset },
      { translateY: positionY.get() - indicatorOffset },
    ],
  }));

  const panGesture = usePanGesture({
    activeOffsetX: [-6, 6],
    failOffsetY: [-16, 16],
    onActivate: (event) => {
      cancelAnimation(positionX);
      cancelAnimation(positionY);
      dragStartX.set(positionX.get());
      isDragging.set(true);
    },
    onUpdate: (event) => {
      const positions = tabCenters;
      if (positions.length !== tabs.length) return;
      const minX = positions[0].x;
      const maxX = positions[positions.length - 1].x;
      positionX.set(Math.max(minX, Math.min(maxX, dragStartX.get() + event.translationX)));
    },
    onDeactivate: (event) => {
      isDragging.set(false);
      const positions = tabCenters;
      if (activeIndex < 0 || positions.length !== tabs.length) return;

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
                width: unit(40),
                height: unit(40),
                borderRadius: unit(1000),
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
                      width: unit(52),
                      height: unit(52),
                      borderRadius: unit(100),
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {isActive || isScanPressed ? (
                      <View
                        style={{
                          ...StyleSheet.absoluteFill,
                          borderRadius: unit(100),
                          backgroundColor: '#003870',
                        }}
                      />
                    ) : (
                      <LinearGradient
                        colors={['#0178cf', 'rgba(0,127,218,0.08)']}
                        locations={[0.06, 0.4]}
                        style={{
                          ...StyleSheet.absoluteFill,
                          borderRadius: unit(100),
                          borderWidth: 1,
                          borderColor: 'rgba(0,127,218,0.12)',
                        }}
                      />
                    )}
                    <IconImage Icon={Icon} size={iconSize} color={iconColor} />
                  </View>
                ) : (
                  <View
                    style={{
                      width: unit(40),
                      height: unit(40),
                      borderRadius: unit(1000),
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    <IconImage Icon={Icon} size={iconSize} color={iconColor} strokeWidth={1.5} />
                  </View>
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