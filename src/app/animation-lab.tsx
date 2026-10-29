import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, RotateCcw, Sparkles } from 'lucide-react-native';
import { GestureDetector, GestureHandlerRootView, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const easingOptions = [
  { label: 'Linear', value: 'linear', code: 'Easing.linear', easing: Easing.linear },
  { label: 'Ease in', value: 'easeIn', code: 'Easing.in(Easing.quad)', easing: Easing.in(Easing.quad) },
  { label: 'Ease out', value: 'easeOut', code: 'Easing.out(Easing.cubic)', easing: Easing.out(Easing.cubic) },
  { label: 'In-out', value: 'inOut', code: 'Easing.inOut(Easing.quad)', easing: Easing.inOut(Easing.quad) },
  { label: 'Bounce', value: 'bounce', code: 'Easing.bounce', easing: Easing.bounce },
] as const;

type EasingName = (typeof easingOptions)[number]['value'];
type AnimationMode = 'timing' | 'tween';

function ChoiceButton({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 999,
        backgroundColor: selected ? '#003870' : '#f1f5f9',
      }}
    >
      <Text style={{ color: selected ? '#fff' : '#334155', fontSize: 13, fontWeight: '600' }}>
        {label}
      </Text>
    </Pressable>
  );
}

// A standalone playground for comparing Reanimated timing and easing curves.
export default function AnimationLabScreen() {
  const router = useRouter();
  const progress = useSharedValue(0);
  const [mode, setMode] = useState<AnimationMode>('tween');
  const [selectedEasing, setSelectedEasing] = useState<EasingName>('easeOut');
  const [duration, setDuration] = useState(600);
  const travelDistance = useSharedValue(0);
  const dragStart = useSharedValue(0);

  const effectiveEasing = mode === 'timing'
    ? Easing.linear
    : easingOptions.find((option) => option.value === selectedEasing)?.easing ?? Easing.out(Easing.cubic);
  const effectiveEasingLabel = mode === 'timing'
    ? 'Linear'
    : easingOptions.find((option) => option.value === selectedEasing)?.label ?? 'Ease out';
  const easingCode = mode === 'timing'
    ? 'Easing.linear'
    : easingOptions.find((option) => option.value === selectedEasing)?.code ?? 'Easing.out(Easing.cubic)';

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0, 1], [0.55, 1]),
    backgroundColor: interpolateColor(progress.get(), [0, 1], ['#36a8e8', '#003870']),
    transform: [
      { translateX: progress.get() * travelDistance.get() },
      { scale: interpolate(progress.get(), [0, 1], [0.82, 1.12]) },
      { rotate: `${interpolate(progress.get(), [0, 1], [0, 180])}deg` },
    ],
  }));

  const panGesture = usePanGesture({
    onActivate: () => {
      cancelAnimation(progress);
      dragStart.set(progress.get());
    },
    onUpdate: (event) => {
      const nextProgress = dragStart.get() + event.translationX / Math.max(1, travelDistance.get());
      progress.set(Math.max(0, Math.min(1, nextProgress)));
    },
    onDeactivate: (event) => {
      const destination = event.canceled
        ? dragStart.get()
        : event.velocityX > 500
          ? 1
          : event.velocityX < -500
            ? 0
            : progress.get() >= 0.5
              ? 1
              : 0;
      progress.set(withTiming(destination, {
        duration,
        easing: effectiveEasing,
      }));
    },
  });

  const resetAnimation = () => {
    cancelAnimation(progress);
    progress.set(0);
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1, backgroundColor: '#f5f7fa' }}
        contentContainerStyle={{
          alignItems: 'center',
          paddingHorizontal: 20,
          paddingTop: 52,
          paddingBottom: 40,
        }}
      >
      <View style={{ width: '100%', maxWidth: 560, gap: 20 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to map"
          onPress={() => router.back()}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start' }}
        >
          <ArrowLeft size={20} color="#003870" />
          <Text style={{ color: '#003870', fontSize: 14, fontWeight: '600' }}>Back</Text>
        </Pressable>

        {/* Header */}
        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Sparkles size={20} color="#0178cf" />
            <Text style={{ color: '#0178cf', fontSize: 12, fontWeight: '700', letterSpacing: 1.2 }}>
              INTERACTIVE GUIDE
            </Text>
          </View>
          <Text style={{ color: '#102a43', fontSize: 30, fontWeight: '700' }}>
            Animation lab
          </Text>
          <Text style={{ color: '#52606d', fontSize: 15, lineHeight: 22 }}>
            Drag the preview to control its motion, then compare how duration and easing change the settle.
          </Text>
        </View>

        {/* Animation Playground  */}
        <View
          style={{
            padding: 20,
            borderRadius: 24,
            backgroundColor: '#fff',
            borderWidth: 1,
            borderColor: '#e5eaf0',
            gap: 18,
          }}
        >
          <View style={{ gap: 10 }}>
            <Text style={{ color: '#102a43', fontSize: 16, fontWeight: '700' }}>Animation style</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <ChoiceButton
                label="Timing"
                selected={mode === 'timing'}
                onPress={() => setMode('timing')}
              />
              <ChoiceButton
                label="Tween easing"
                selected={mode === 'tween'}
                onPress={() => setMode('tween')}
              />
            </View>
            <Text style={{ color: '#627d98', fontSize: 13, lineHeight: 19 }}>
              Both use `withTiming`. Timing uses a straight, linear pace; tween easing shapes how
              the motion accelerates and settles.
            </Text>
          </View>

    
          <View style={{ gap: 10, opacity: mode === 'timing' ? 0.45 : 1 }}>
            <Text style={{ color: '#102a43', fontSize: 16, fontWeight: '700' }}>Easing curve</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {easingOptions.map((option) => (
                <ChoiceButton
                  key={option.value}
                  label={option.label}
                  selected={mode === 'tween' && selectedEasing === option.value}
                  onPress={() => {
                    setMode('tween');
                    setSelectedEasing(option.value);
                  }}
                />
              ))}
            </View>
            <Text style={{ color: '#627d98', fontSize: 12 }}>
              The curve is applied over the full duration.
            </Text>
          </View>

          {/* Duration Options and Easing Curve Selection */}
          <View style={{ gap: 10 }}>
            <Text style={{ color: '#102a43', fontSize: 16, fontWeight: '700' }}>Duration</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[300, 600, 1000].map((milliseconds) => (
                <ChoiceButton
                  key={milliseconds}
                  label={`${milliseconds} ms`}
                  selected={duration === milliseconds}
                  onPress={() => setDuration(milliseconds)}
                />
              ))}
            </View>
          </View>

          <View style={{ gap: 10 }}>
            <Text style={{ color: '#102a43', fontSize: 16, fontWeight: '700' }}>Preview</Text>
            <View
              onLayout={(event) => {
                travelDistance.set(Math.max(0, event.nativeEvent.layout.width - 52));
              }}
              style={{
                height: 72,
                justifyContent: 'center',
                paddingHorizontal: 8,
                borderRadius: 18,
                backgroundColor: '#eef5fa',
                overflow: 'hidden',
              }}
            >
              <GestureDetector gesture={panGesture}>
                <View
                  accessibilityRole="adjustable"
                  accessibilityLabel="Animation preview. Drag left or right to control progress."
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  <Animated.View
                    style={[
                      {
                        width: 36,
                        height: 36,
                        borderRadius: 12,
                      },
                      animatedStyle,
                    ]}
                  />
                </View>
              </GestureDetector>
            </View>
            <Text style={{ color: '#627d98', fontSize: 12 }}>
              Drag the marker left or right. Release to settle using the selected easing.
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Reset animation"
                onPress={resetAnimation}
                style={{
                  width: 48,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 14,
                  backgroundColor: '#eaf2f8',
                }}
              >
                <RotateCcw size={18} color="#003870" />
              </Pressable>
            </View>
          </View>

          <View style={{ padding: 14, borderRadius: 16, backgroundColor: '#f6f9fc', gap: 6 }}>
            <Text style={{ color: '#52606d', fontSize: 12, fontWeight: '700' }}>
              PAN + SETTLE CONFIGURATION
            </Text>
            <Text style={{ color: '#003870', fontSize: 12, lineHeight: 19, fontFamily: 'monospace' }}>
              {`usePanGesture({\n  onUpdate: (x) => progress.set(dragStart + x / travel),\n  onDeactivate: () => progress.set(\n    withTiming(destination, {\n      duration: ${duration},\n      easing: ${easingCode},\n    })\n  ),\n})`}
            </Text>
            <Text style={{ color: '#627d98', fontSize: 12 }}>
              Effective curve: {effectiveEasingLabel}
            </Text>
          </View>
        </View>

        <Text style={{ color: '#627d98', fontSize: 13, lineHeight: 20 }}>
          Try Bounce for a bouncing finish, then switch to Linear at the same duration.
          Drag and release after each change to feel how the settling motion responds.
        </Text>
      </View>
      </ScrollView>
    </GestureHandlerRootView>
  );
}
