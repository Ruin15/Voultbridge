import { FONT_FAMILIES } from '@/constants/fonts';
import { ChevronDown } from 'lucide-react-native';
import { Pressable, Text } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

type ChargersDropdownProps = {
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  unit: (value: number) => number;
  fontsLoaded: boolean;
  progress: SharedValue<number>;
  disabled: boolean;
};

export default function ChargersDropdown({
  expanded,
  onExpandedChange,
  unit,
  fontsLoaded,
  progress,
  disabled,
}: ChargersDropdownProps) {
  const mediumFont = fontsLoaded ? FONT_FAMILIES.secondaryMedium : undefined;
  const iconStyle = useAnimatedStyle(
    () => {
      'worklet';
      return {
        transform: [
          {
            rotateZ: `${interpolate(
              progress.get(),
              [0, 1],
              [-90, 0],
              Extrapolation.CLAMP,
            )}deg`,
          },
        ],
      };
    },
    [progress],
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Chargers"
      accessibilityState={{ expanded }}
      disabled={disabled}
      onPress={() => onExpandedChange(!expanded)}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: unit(16),
        paddingBottom: unit(16),
      }}
    >
      <Text
        style={{
          color: '#8b8d90',
          fontFamily: mediumFont,
          fontSize: unit(12),
          lineHeight: unit(20),
        }}
      >
        CHARGERS
      </Text>
      <Animated.View style={iconStyle}>
        <ChevronDown size={unit(18)} color="#323a3f" strokeWidth={2} />
      </Animated.View>
    </Pressable>
  );
}