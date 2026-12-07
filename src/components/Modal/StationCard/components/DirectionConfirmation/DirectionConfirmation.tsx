import { FONT_FAMILIES } from '@/constants/fonts';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import useFilterDropdownMotion from '../../../../FilterDropdown/hooks/useFilterDropdownMotion';
import * as directionConstants from './constants/directionConfirmation.constants';
import DirectionConfirmationButton from './DirectionConfirmationButton';

type DirectionConfirmationProps = {
  visible: boolean;
  confirming: boolean;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function DirectionConfirmation({
  visible,
  confirming,
  fontsLoaded,
  unit,
  onConfirm,
  onCancel,
}: DirectionConfirmationProps) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const regularFont = fontsLoaded ? FONT_FAMILIES.secondaryRegular : undefined;
  const semiboldFont = fontsLoaded ? FONT_FAMILIES.secondarySemibold : undefined;
  const triggerBounds = { x: width - unit(52), y: insets.top + unit(8), width: unit(44), height: unit(44) };
  const viewport = { x: 0, y: 0, width, height };
  const motion = useFilterDropdownMotion(
    visible,
    triggerBounds,
    viewport,
    onCancel,
    directionConstants,
  );

  return (
    <Modal
      animationType="none"
      onRequestClose={motion.requestClose}
      statusBarTranslucent
      transparent
      visible={motion.isMounted}
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          <Animated.View pointerEvents="none" style={[{ position: 'absolute', backgroundColor: 'rgba(0,0,0,0.36)', borderRadius: 1000 }, motion.backdropAnimatedStyle]} />
          <Pressable accessibilityRole="button" accessibilityLabel="Close Google Maps confirmation" onPress={motion.requestClose} style={{ position: 'absolute', inset: 0 }} />
          <GestureDetector gesture={motion.dragGesture}>
            <Animated.View
              animatedProps={motion.sheetAnimatedProps}
              onLayout={(event) => motion.setSheetHeight(event.nativeEvent.layout.height)}
              style={[
                {
                  position: 'absolute',
                  right: 0,
                  bottom: 0,
                  left: 0,
                  maxHeight: height,
                  paddingTop: unit(28),
                  paddingHorizontal: unit(24),
                  paddingBottom: unit(36) + insets.bottom,
                  borderTopLeftRadius: unit(24),
                  borderTopRightRadius: unit(24),
                  backgroundColor: '#ffffff',
                },
                motion.sheetAnimatedStyle,
              ]}
            >
              <View style={{ alignItems: 'center' }}>
                <View style={{ width: unit(40), height: unit(4), borderRadius: unit(100), backgroundColor: 'rgba(50,58,63,0.12)' }} />
              </View>
              <ScrollView bounces={false} contentContainerStyle={{ alignItems: 'center' }} showsVerticalScrollIndicator={false}>
                <Image accessibilityLabel="Google Maps" accessible resizeMode="contain" source={require('../../../../../../assets/voltbridge/google-maps.png')} style={{ width: unit(50), height: unit(50), marginTop: unit(28) }} />
                <Text style={{ marginTop: unit(20), color: '#323a3f', fontFamily: semiboldFont, fontSize: unit(20), lineHeight: unit(24), textAlign: 'center' }}>Proceed to Google Maps</Text>
                <Text style={{ marginTop: unit(10), color: 'rgba(50,58,63,0.5)', fontFamily: regularFont, fontSize: unit(14), lineHeight: unit(20), textAlign: 'center' }}>This will redirect you to Google Maps.</Text>
                <View style={{ width: '100%', gap: unit(12), marginTop: unit(32) }}>
                  <DirectionConfirmationButton variant="primary" label="Continue" accessibilityLabel="Continue to Google Maps" disabled={confirming} fontsLoaded={fontsLoaded} unit={unit} onPress={onConfirm} />
                  <DirectionConfirmationButton variant="secondary" label="Back" accessibilityLabel="Back" fontsLoaded={fontsLoaded} unit={unit} onPress={motion.requestClose} />
                </View>
              </ScrollView>
            </Animated.View>
          </GestureDetector>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}
