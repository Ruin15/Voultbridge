import { FONT_FAMILIES } from '@/constants/fonts';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, Text, View } from 'react-native';

type DirectionConfirmationButtonProps = {
  variant: 'primary' | 'secondary';
  label: string;
  accessibilityLabel: string;
  disabled?: boolean;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  onPress: () => void;
};

export default function DirectionConfirmationButton({
  variant,
  label,
  accessibilityLabel,
  disabled = false,
  fontsLoaded,
  unit,
  onPress,
}: DirectionConfirmationButtonProps) {
  const actionFont = fontsLoaded ? FONT_FAMILIES.primaryDisplay : undefined;
  const buttonStyle = {
    minHeight: unit(50),
    paddingVertical: unit(14),
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderWidth: 1,
    borderColor: 'rgba(50,58,63,0.08)',
    borderRadius: unit(100),
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{ opacity: disabled ? 0.7 : 1 }}
    >
      {variant === 'primary' ? (
        <LinearGradient
          colors={['#0178cf', '#012d4d']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={buttonStyle}
        >
          <ButtonLabel
            label={label}
            color="#ffffff"
            font={actionFont}
            unit={unit}
          />
        </LinearGradient>
      ) : (
        <View style={buttonStyle}>
          <ButtonLabel
            label={label}
            color="rgba(50,58,63,0.5)"
            font={actionFont}
            unit={unit}
          />
        </View>
      )}
    </Pressable>
  );
}

function ButtonLabel({
  label,
  color,
  font,
  unit,
}: {
  label: string;
  color: string;
  font: string | undefined;
  unit: (value: number) => number;
}) {
  return (
    <Text
      style={{
        color,
        fontFamily: font,
        fontSize: unit(14),
        lineHeight: unit(20),
        letterSpacing: unit(1),
        textAlign: 'center',
        textTransform: 'uppercase',
      }}
    >
      {label}
    </Text>
  );
}
