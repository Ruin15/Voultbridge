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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const regularFont = fontsLoaded ? FONT_FAMILIES.secondaryRegular : undefined;
  const semiboldFont = fontsLoaded ? FONT_FAMILIES.secondarySemibold : undefined;

  return (
    <Modal
      animationType="slide"
      onRequestClose={onCancel}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View
        style={{
          flex: 1,
          justifyContent: 'flex-end',
          backgroundColor: 'rgba(0,0,0,0.36)',
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close Google Maps confirmation"
          onPress={onCancel}
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
          }}
        />
        <View
          style={{
            maxHeight: height,
            overflow: 'hidden',
            paddingTop: unit(28),
            paddingHorizontal: unit(24),
            paddingBottom: unit(36) + insets.bottom,
            borderTopLeftRadius: unit(24),
            borderTopRightRadius: unit(24),
            backgroundColor: '#ffffff',
          }}
        >
          <View style={{ alignItems: 'center' }}>
            <View
              style={{
                width: unit(40),
                height: unit(4),
                borderRadius: unit(100),
                backgroundColor: 'rgba(50,58,63,0.12)',
              }}
            />
          </View>

          <ScrollView
            bounces={false}
            contentContainerStyle={{ alignItems: 'center' }}
            showsVerticalScrollIndicator={false}
          >
            <Image
              accessibilityLabel="Google Maps"
              accessible
              resizeMode="contain"
              source={require('../../../../../../assets/voltbridge/google-maps.png')}
              style={{
                width: unit(50),
                height: unit(50),
                marginTop: unit(28),
              }}
            />
            <Text
              style={{
                marginTop: unit(20),
                color: '#323a3f',
                fontFamily: semiboldFont,
                fontSize: unit(20),
                lineHeight: unit(24),
                textAlign: 'center',
              }}
            >
              Proceed to Google Maps
            </Text>
            <Text
              style={{
                marginTop: unit(10),
                color: 'rgba(50,58,63,0.5)',
                fontFamily: regularFont,
                fontSize: unit(14),
                lineHeight: unit(20),
                textAlign: 'center',
              }}
            >
              This will redirect you to Google Maps.
            </Text>

            <View style={{ width: '100%', gap: unit(12), marginTop: unit(32) }}>
              <DirectionConfirmationButton
                variant="primary"
                label="Continue"
                accessibilityLabel="Continue to Google Maps"
                disabled={confirming}
                fontsLoaded={fontsLoaded}
                unit={unit}
                onPress={onConfirm}
              />
              <DirectionConfirmationButton
                variant="secondary"
                label="Back"
                accessibilityLabel="Back"
                fontsLoaded={fontsLoaded}
                unit={unit}
                onPress={onCancel}
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
