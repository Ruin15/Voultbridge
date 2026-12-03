import { FONT_FAMILIES } from '@/constants/fonts';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, Text, View } from 'react-native';

type StationCardActionsProps = {
  disabledReason: 'maintenance' | 'unavailable' | null;
  expanded: boolean;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  onStartCharging: () => void;
  onDirections: () => void;
};

export default function StationCardActions({
  disabledReason,
  expanded,
  fontsLoaded,
  unit,
  onStartCharging,
  onDirections,
}: StationCardActionsProps) {
  const actionFont = fontsLoaded ? FONT_FAMILIES.primaryDisplay : undefined;
  const disabled = disabledReason !== null;

  return (
    <View style={{ flexDirection: 'row', gap: unit(8), marginTop: unit(4) }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          disabledReason === 'maintenance'
            ? 'Start charging, station under maintenance'
            : disabledReason === 'unavailable'
              ? 'Start charging, no slots available'
            : 'Start charging'
        }
        accessibilityHint={
          disabledReason
            ? disabledReason === 'maintenance'
              ? 'Start charging is unavailable because the station is under maintenance.'
              : 'Start charging is unavailable because no charging slots are available.'
            : undefined
        }
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onStartCharging}
        style={{ flex: 1, opacity: disabled ? 0.5 : 1 }}
      >
        <LinearGradient
          colors={['#0178cf', '#003870']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={{
            minHeight: unit(46),
            paddingHorizontal: unit(8),
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: unit(24),
          }}
        >
          <Text
            style={{
              color: '#ffffff',
              fontFamily: actionFont,
              fontSize: unit(expanded ? 12 : 14),
              lineHeight: unit(20),
              letterSpacing: unit(1),
              textAlign: 'center',
            }}
          >
            START CHARGING
          </Text>
        </LinearGradient>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Directions"
        onPress={onDirections}
        style={{
          flex: 1,
          minHeight: unit(46),
          paddingHorizontal: unit(8),
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: 'rgba(50,58,63,0.22)',
          borderRadius: unit(24),
        }}
      >
        <Text
          style={{
            color: '#0076b8',
            fontFamily: actionFont,
            fontSize: unit(expanded ? 12 : 14),
            lineHeight: unit(20),
            letterSpacing: unit(1),
            textAlign: 'center',
          }}
        >
          DIRECTIONS
        </Text>
      </Pressable>
    </View>
  );
}
