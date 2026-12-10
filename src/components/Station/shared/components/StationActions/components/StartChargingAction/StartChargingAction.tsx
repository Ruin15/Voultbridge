import { FONT_FAMILIES } from '@/constants/fonts';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, Text } from 'react-native';
import { useState } from 'react';
import { Spinner } from '@/components/ui/spinner';
import Animated, {
  BounceInLeft,
  BounceOutLeft,
} from 'react-native-reanimated';
import {
  STATION_ACTION_ENTER_DURATION_MS,
  STATION_ACTION_EXIT_DURATION_MS,
  STATION_VARIANT_LAYOUT,
} from '../../../../constants/stationVariant.constants';
import type { StationVariant } from '../../../../types/stationShared.types';

type Props = {
  selected: boolean;
  disabledReason: 'maintenance' | 'unavailable' | null;
  selectedChargerPointId?: string | null;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  variant: StationVariant;
  onStartCharging: () => void;
};

export default function StartChargingAction({
  selected,
  disabledReason,
  selectedChargerPointId,
  fontsLoaded,
  unit,
  variant,
  onStartCharging,
}: Props) {
  const [connecting, setConnecting] = useState(false);
  const layout = STATION_VARIANT_LAYOUT[variant];
  const isScreen = variant === 'screen';
  const disabled = disabledReason !== null;

  const handleStartCharging = async () => {
    if (connecting || disabled || !selectedChargerPointId) return;
    setConnecting(true);
    try {
      await onStartCharging();
      // TODO(CHARGING_TRANSACTION): navigate to the charging transaction page here,
      // passing stationId and chargerPointId. The page is not implemented yet.
    } finally {
      setConnecting(false);
    }
  };

  if (!selected) return null;

  return (
    <Animated.View
      entering={
        isScreen
          ? undefined
          : BounceInLeft.duration(STATION_ACTION_ENTER_DURATION_MS)
      }
      exiting={
        isScreen
          ? undefined
          : BounceOutLeft.duration(STATION_ACTION_EXIT_DURATION_MS)
      }
      style={{ flex: 1, minWidth: 0 }}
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
        accessibilityState={{
          disabled: disabled || connecting || !selectedChargerPointId,
        }}
        disabled={disabled || connecting || !selectedChargerPointId}
        onPress={() => void handleStartCharging()}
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
          {connecting ? (
            <Spinner size="small" color="#ffffff" />
          ) : (
            <Text
              style={{
                color: '#ffffff',
                fontFamily: fontsLoaded ? FONT_FAMILIES.primaryDisplay : undefined,
                fontSize: unit(layout.actionFontSize),
                lineHeight: unit(layout.actionLineHeight),
                letterSpacing: unit(1),
                textAlign: 'center',
                textTransform: 'uppercase',
              }}
            >
              {isScreen ? 'Start Charging' : 'START CHARGING'}
            </Text>
          )}
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}
