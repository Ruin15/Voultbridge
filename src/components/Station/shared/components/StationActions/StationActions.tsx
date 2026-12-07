import { FONT_FAMILIES } from '@/constants/fonts';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, Text, View } from 'react-native';
import { STATION_VARIANT_LAYOUT } from '../../constants/stationVariant.constants';
import type { StationVariant } from '../../types/stationShared.types';

type StationActionsProps = {
  variant: StationVariant;
  disabledReason: 'maintenance' | 'unavailable' | null;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  onStartCharging: () => void;
  onDirections: () => void;
};

export default function StationActions({
  variant,
  disabledReason,
  fontsLoaded,
  unit,
  onStartCharging,
  onDirections,
}: StationActionsProps) {
  const layout = STATION_VARIANT_LAYOUT[variant];
  const actionFont = fontsLoaded ? FONT_FAMILIES.primaryDisplay : undefined;
  const disabled = disabledReason !== null;
  const isScreen = variant === 'screen';

  return (
    <View
      style={{
        flexDirection: 'row',
        gap: unit(layout.actionsGap),
        marginTop: unit(layout.actionsMarginTop),
      }}
    >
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
        style={{
          flex: 1,
          minWidth: 0,
          opacity: disabled ? 0.5 : 1,
          borderWidth: isScreen ? 1 : 0,
          borderColor: 'rgba(50,58,63,0.12)',
          borderRadius: unit(layout.actionBorderRadius),
          shadowColor: isScreen ? '#323a3f' : 'transparent',
          shadowOffset: isScreen
            ? { width: 0, height: unit(4) }
            : { width: 0, height: 0 },
          shadowOpacity: isScreen ? 0.09 : 0,
          shadowRadius: isScreen ? unit(3) : 0,
          elevation: isScreen ? 3 : 0,
        }}
      >
        <LinearGradient
          colors={isScreen ? ['#0178cf', '#012d4d'] : ['#0178cf', '#003870']}
          start={isScreen ? { x: 0.5, y: 0 } : { x: 0, y: 0.5 }}
          end={isScreen ? { x: 0.5, y: 1 } : { x: 1, y: 0.5 }}
          style={{
            minHeight: unit(layout.actionMinHeight),
            paddingHorizontal: unit(layout.actionPaddingHorizontal),
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: unit(layout.actionBorderRadius),
          }}
        >
          <Text
            style={{
              color: '#ffffff',
              fontFamily: actionFont,
              fontSize: unit(layout.actionFontSize),
              lineHeight: unit(layout.actionLineHeight),
              letterSpacing: unit(1),
              textAlign: 'center',
              textTransform: 'uppercase',
            }}
          >
            {isScreen ? 'Start Charging' : 'START CHARGING'}
          </Text>
        </LinearGradient>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Directions"
        onPress={onDirections}
        style={{
          flex: 1,
          minWidth: 0,
          minHeight: unit(layout.actionMinHeight),
          paddingHorizontal: unit(layout.actionPaddingHorizontal),
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: isScreen ? 'rgba(50,58,63,0.25)' : 'rgba(50,58,63,0.22)',
          borderRadius: unit(layout.actionBorderRadius),
          backgroundColor: isScreen ? '#ffffff' : 'transparent',
          shadowColor: isScreen ? '#323a3f' : 'transparent',
          shadowOffset: isScreen
            ? { width: 0, height: unit(4) }
            : { width: 0, height: 0 },
          shadowOpacity: isScreen ? 0.09 : 0,
          shadowRadius: isScreen ? unit(3) : 0,
          elevation: isScreen ? 3 : 0,
        }}
      >
        <Text
          style={{
            color: '#0076b8',
            fontFamily: actionFont,
            fontSize: unit(layout.actionFontSize),
            lineHeight: unit(layout.actionLineHeight),
            letterSpacing: unit(1),
            textAlign: 'center',
            textTransform: 'uppercase',
          }}
        >
          {isScreen ? 'Directions' : 'DIRECTIONS'}
        </Text>
      </Pressable>
    </View>
  );
}
