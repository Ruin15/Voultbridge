import { FONT_FAMILIES } from '@/constants/fonts';
import { LinearGradient } from 'expo-linear-gradient';
import { Car } from 'lucide-react-native';
import { useCallback } from 'react';
import {
  Pressable,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, {
  useReducedMotion,
  type SharedValue,
} from 'react-native-reanimated';
import { useScrollItemEntrance } from '@/components/ui/AnimatedScrollView';
import VehicleConnector from '../../../../Vehicle/VehicleConnector';
import { AnimatedCheck } from '../AnimatedCheck';
import { VEHICLE_MENU_COLORS } from '../../constants/vehicleMenu.constants';

export type VehicleOption = {
  id: string;
  name: string;
  plateNumber: string;
  connector: string;
};

type VehicleRowProps = {
  unit: (value: number) => number;
  vehicle: VehicleOption;
  isSelected: boolean;
  isActivating: boolean;
  fontsLoaded: boolean;
  scrollY: SharedValue<number>;
  rowHeight: number;
  viewportHeight: number;
  itemWidth: number;
  index: number;
  onSelect: (vehicleId: string) => void;
  activationGeneration: number;
  onCheckFinish?: (generation: number) => void;
  onLayout?: (event: LayoutChangeEvent) => void;
};

export default function VehicleRow({
  unit,
  vehicle,
  isSelected,
  isActivating,
  fontsLoaded,
  scrollY,
  rowHeight,
  viewportHeight,
  itemWidth,
  index,
  onSelect,
  activationGeneration,
  onCheckFinish,
  onLayout,
}: VehicleRowProps) {
  const reducedMotion = useReducedMotion();
  const entranceAnimatedStyle = useScrollItemEntrance({
    scrollY,
    index,
    itemHeight: rowHeight,
    viewportHeight,
    itemWidth,
    enabled: !reducedMotion,
    exitAtTop: true,
  });
  const handleCheckFinish = useCallback(
    () => onCheckFinish?.(activationGeneration),
    [activationGeneration, onCheckFinish]
  );
  const labelFont = fontsLoaded ? FONT_FAMILIES.secondaryRegular : undefined;
  const mediumFont = fontsLoaded ? FONT_FAMILIES.secondaryMedium : undefined;

  return (
    <Animated.View style={entranceAnimatedStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Select ${vehicle.name}`}
        accessibilityState={{ selected: isSelected }}
        onPress={() => onSelect(vehicle.id)}
        onLayout={onLayout}
        style={{
          minHeight: unit(65),
          flexDirection: 'row',
          alignItems: 'center',
          gap: unit(12),
          paddingHorizontal: unit(12),
          borderBottomWidth: 1,
          borderBottomColor: VEHICLE_MENU_COLORS.rowDivider,
          backgroundColor: VEHICLE_MENU_COLORS.surface,
        }}
      >
        <LinearGradient
          colors={[VEHICLE_MENU_COLORS.brand, VEHICLE_MENU_COLORS.brandDark]}
          start={{ x: 0, y: 0.15 }}
          end={{ x: 1, y: 1 }}
          style={{
            width: unit(40),
            height: unit(40),
            borderRadius: unit(20),
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Car
            size={unit(16)}
            color={VEHICLE_MENU_COLORS.surface}
            strokeWidth={1.8}
          />
        </LinearGradient>

        <View style={{ flex: 1, minWidth: 0, justifyContent: 'center' }}>
          <Text
            numberOfLines={1}
            style={{
              color: isSelected
                ? VEHICLE_MENU_COLORS.brandDark
                : VEHICLE_MENU_COLORS.textPrimary,
              fontFamily: labelFont,
              fontSize: unit(14),
              lineHeight: unit(20),
            }}
          >
            {vehicle.name}
          </Text>

          <View
            style={{ flexDirection: 'row', gap: unit(8), marginTop: unit(2) }}
          >
            <Text
              numberOfLines={1}
              style={{
                marginTop: unit(2),
                color: VEHICLE_MENU_COLORS.textMuted,
                fontFamily: mediumFont,
                fontSize: unit(12),
                lineHeight: unit(20),
              }}
            >
              {vehicle.plateNumber}
            </Text>

            <VehicleConnector
              connector={vehicle.connector}
              unit={unit}
              fontsLoaded={fontsLoaded}
            />
          </View>
        </View>

        {isSelected ? (
          <AnimatedCheck
            key={activationGeneration}
            size={unit(20)}
            animate={isActivating}
            onFinish={handleCheckFinish}
          />
        ) : null}
      </Pressable>
    </Animated.View>
  );
}
