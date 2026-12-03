import { FONT_CLASSES } from '@/constants/fonts';
import { BlurView } from 'expo-blur';
import { CarFront, ChevronDown } from 'lucide-react-native';
import { Text } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { PressGlow } from '@/components/ui/PressGlow';
import { VEHICLE_TRIGGER_HEIGHT_UNITS } from '../../constants/vehicleMenu.constants';
import type { VehicleTriggerProps } from '../../types/selectVehicle.types';

export default function VehicleTrigger({
  unit,
  mapBlurTarget,
  fontsLoaded,
  vehicleName,
  progress,
  onPressIn,
  onPressOut,
  onPress,
}: VehicleTriggerProps) {
  const chevronStyle = useAnimatedStyle(() => ({
    transform: [
      {
        rotate: `${interpolate(
          progress.get(),
          [0, 1],
          [0, 180],
          Extrapolation.CLAMP
        )}deg`,
      },
    ],
  }));

  return (
    <PressGlow
      accessibilityRole="button"
      accessibilityLabel="Select vehicle"
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      onPress={onPress}
      className="border border-[rgba(50,58,63,0.08)] bg-[rgba(255,255,255,0.3)]"
      style={{
        minWidth: 0,
        flexDirection: 'row',
        alignItems: 'center',
        height: unit(VEHICLE_TRIGGER_HEIGHT_UNITS),
        borderRadius: unit(100),
        overflow: 'hidden',
      }}
    >
      <BlurView
        blurTarget={mapBlurTarget}
        intensity={30}
        tint="light"
        blurMethod="dimezisBlurViewSdk31Plus"
        style={{
          flex: 1,
          minWidth: 0,
          flexDirection: 'row',
          alignItems: 'center',
          height: unit(VEHICLE_TRIGGER_HEIGHT_UNITS),
          paddingHorizontal: unit(12),
          gap: unit(8),
          borderRadius: unit(100),
          borderWidth: 1,
          borderColor: 'rgba(50,58,63,0.08)',
          backgroundColor: 'rgba(255,255,255,0.3)',
        }}
      >
        <CarFront size={unit(20)} color="#323a3f" />
        <Text
          numberOfLines={1}
          style={{ fontSize: unit(14), lineHeight: unit(20) }}
          className={`flex-1 text-[#323a3f] ${
            fontsLoaded ? FONT_CLASSES.secondarySemibold : ''
          }`}
        >
          {vehicleName}
        </Text>
        <Animated.View style={chevronStyle}>
          <ChevronDown size={unit(20)} color="#323a3f" />
        </Animated.View>
      </BlurView>
    </PressGlow>
  );
}
