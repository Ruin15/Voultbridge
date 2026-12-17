import { FONT_FAMILIES } from '@/constants/fonts';
import { Pressable, Text, View } from 'react-native';
import { Navigation } from 'lucide-react-native';
import Animated from 'react-native-reanimated';
import StartChargingAction from './components/StartChargingAction/StartChargingAction';
import useStartChargingReveal from './hooks/useStartChargingReveal';
import { STATION_VARIANT_LAYOUT } from '../../constants/stationVariant.constants';
import type { StationVariant } from '../../types/stationShared.types';

type StationActionsProps = {
  variant: StationVariant;
  disabledReason: 'maintenance' | 'unavailable' | null;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  onStartCharging: () => void;
  onDirections: () => void;
  selected?: boolean;
  selectedChargerPointId?: string | null;
};

const SLOT_STYLE = { flexBasis: 0, flexShrink: 1, minWidth: 0 } as const;

export default function StationActions({
  variant,
  disabledReason,
  fontsLoaded,
  unit,
  onStartCharging,
  onDirections,
  selected = false,
  selectedChargerPointId,
}: StationActionsProps) {
  const layout = STATION_VARIANT_LAYOUT[variant];
  const actionFont = fontsLoaded ? FONT_FAMILIES.primaryDisplay : undefined;
  const isScreen = variant === 'screen';
  const { startStyle, directionsStyle } = useStartChargingReveal(
    selected,
    !isScreen,
    unit(layout.actionsGap),
  );

  return (
    <View
      style={{
        flexDirection: 'row',
        marginTop: unit(layout.actionsMarginTop),
      }}
    >
      <Animated.View
        pointerEvents={selected ? 'auto' : 'none'}
        accessibilityElementsHidden={!selected}
        importantForAccessibility={selected ? 'auto' : 'no-hide-descendants'}
        style={[SLOT_STYLE, { overflow: 'hidden' }, startStyle]}
      >
        <StartChargingAction
          disabledReason={disabledReason}
          selectedChargerPointId={selectedChargerPointId}
          fontsLoaded={fontsLoaded}
          unit={unit}
          variant={variant}
          onStartCharging={onStartCharging}
        />
      </Animated.View>

      <Animated.View style={[SLOT_STYLE, directionsStyle]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Directions"
          hitSlop={unit(4)}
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
          <View
            style={{ flexDirection: 'row', alignItems: 'center', gap: unit(4) }}
          >
            <Navigation size={unit(12)} color="#0076b8" />
            <Text
              numberOfLines={1}
              ellipsizeMode="clip"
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
          </View>
        </Pressable>
      </Animated.View>
    </View>
  );
}