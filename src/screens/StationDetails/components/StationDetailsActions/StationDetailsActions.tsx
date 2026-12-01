import { FONT_FAMILIES } from '@/constants/fonts';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, Text, View } from 'react-native';
import {
  STATION_DETAILS_COLORS,
  STATION_DETAILS_LAYOUT,
} from '../../constants/stationDetails.constants';
import type { StationDetailsViewModel } from '../../types/stationDetails.types';

type StationDetailsActionsProps = {
  station: StationDetailsViewModel;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  onStartCharging: (stationId: string) => void;
  onDirections: () => void;
};

export default function StationDetailsActions({
  station,
  fontsLoaded,
  unit,
  onStartCharging,
  onDirections,
}: StationDetailsActionsProps) {
  const disabled = station.startChargingDisabledReason !== null;
  const actionFont = fontsLoaded ? FONT_FAMILIES.primaryDisplay : undefined;

  return (
    <View
      style={{
        flexDirection: 'row',
        gap: unit(STATION_DETAILS_LAYOUT.actionsGap),
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          station.startChargingDisabledReason === 'maintenance'
            ? 'Start charging, station under maintenance'
            : station.startChargingDisabledReason === 'unavailable'
              ? 'Start charging, no slots available'
              : 'Start charging'
        }
        accessibilityState={{ disabled }}
        accessibilityHint={
          station.startChargingDisabledReason === 'maintenance'
            ? 'Start charging is unavailable because the station is under maintenance.'
            : station.startChargingDisabledReason === 'unavailable'
              ? 'Start charging is unavailable because no charging slots are available.'
              : undefined
        }
        disabled={disabled}
        onPress={() => onStartCharging(station.id)}
        style={{
          flex: 1,
          minWidth: 0,
          opacity: disabled ? STATION_DETAILS_COLORS.actionDisabledOpacity : 1,
          borderWidth: unit(STATION_DETAILS_LAYOUT.borderWidth),
          borderColor: STATION_DETAILS_COLORS.border,
          borderRadius: unit(STATION_DETAILS_LAYOUT.actionButtonRadius),
          shadowColor: STATION_DETAILS_COLORS.text,
          shadowOffset: {
            width: 0,
            height: unit(STATION_DETAILS_LAYOUT.actionShadowYOffset),
          },
          shadowOpacity: STATION_DETAILS_LAYOUT.actionShadowOpacity,
          shadowRadius: unit(STATION_DETAILS_LAYOUT.actionShadowRadius),
          elevation: 3,
        }}
      >
        <LinearGradient
          colors={[
            STATION_DETAILS_COLORS.actionGradientStart,
            STATION_DETAILS_COLORS.actionGradientEnd,
          ]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={{
            minHeight: unit(STATION_DETAILS_LAYOUT.actionButtonMinHeight),
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: unit(
              STATION_DETAILS_LAYOUT.actionButtonHorizontalPadding,
            ),
            borderRadius: unit(STATION_DETAILS_LAYOUT.actionButtonRadius),
          }}
        >
          <Text
            style={{
              color: STATION_DETAILS_COLORS.actionGradientText,
              fontFamily: actionFont,
              fontSize: unit(STATION_DETAILS_LAYOUT.actionFontSize),
              lineHeight: unit(STATION_DETAILS_LAYOUT.actionLineHeight),
              letterSpacing: unit(STATION_DETAILS_LAYOUT.actionLetterSpacing),
              textAlign: 'center',
              textTransform: 'uppercase',
            }}
          >
            Start Charging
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
          minHeight: unit(STATION_DETAILS_LAYOUT.actionButtonMinHeight),
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: unit(
            STATION_DETAILS_LAYOUT.actionButtonHorizontalPadding,
          ),
          borderWidth: unit(STATION_DETAILS_LAYOUT.borderWidth),
          borderColor: STATION_DETAILS_COLORS.actionBorder,
          borderRadius: unit(STATION_DETAILS_LAYOUT.actionButtonRadius),
          backgroundColor: STATION_DETAILS_COLORS.background,
          shadowColor: STATION_DETAILS_COLORS.text,
          shadowOffset: {
            width: 0,
            height: unit(STATION_DETAILS_LAYOUT.actionShadowYOffset),
          },
          shadowOpacity: STATION_DETAILS_LAYOUT.actionShadowOpacity,
          shadowRadius: unit(STATION_DETAILS_LAYOUT.actionShadowRadius),
          elevation: 3,
        }}
      >
        <Text
          style={{
            color: STATION_DETAILS_COLORS.accent,
            fontFamily: actionFont,
            fontSize: unit(STATION_DETAILS_LAYOUT.actionFontSize),
            lineHeight: unit(STATION_DETAILS_LAYOUT.actionLineHeight),
            letterSpacing: unit(STATION_DETAILS_LAYOUT.actionLetterSpacing),
            textAlign: 'center',
            textTransform: 'uppercase',
          }}
        >
          Directions
        </Text>
      </Pressable>
    </View>
  );
}
