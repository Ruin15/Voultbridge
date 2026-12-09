import { FONT_FAMILIES } from '@/constants/fonts';
import { PlugZap, Zap } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import type {
  ChargerPoint,
  ChargerPointAvailabilityStatus,
} from '../../../../../types/station';
import type { StationVariant } from '../../../../Station/shared/types/stationShared.types';
import { STATION_VARIANT_LAYOUT } from '../../../../Station/shared/constants/stationVariant.constants';
import { STATION_VARIANT_COLORS } from '../../../../Station/shared/constants/stationVariant.constants';
import ChargerSpecColumn from '../ChargerSpecColumn';
import ChargerPointStatus from '../ChargerPointStatus';

type ChargerPointCardProps = {
  charger: ChargerPoint;
  status: ChargerPointAvailabilityStatus | null;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  variant?: StationVariant;
  selected?: boolean;
  stationUnderMaintenance?: boolean;
  onSelectedChange?: (chargerId: string) => void;
};

export default function ChargerPointCard({
  charger,
  status,
  fontsLoaded,
  unit,
  variant = 'card',
  selected = false,
  stationUnderMaintenance = false,
  onSelectedChange,
}: ChargerPointCardProps) {
  const mediumFont = fontsLoaded ? FONT_FAMILIES.secondaryMedium : undefined;
  const semiboldFont = fontsLoaded ? FONT_FAMILIES.secondarySemibold : undefined;
  const layout = STATION_VARIANT_LAYOUT[variant];
  const disabled = stationUnderMaintenance || status === 'occupied';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${charger.name}${selected ? ', selected' : ''}${stationUnderMaintenance ? ', station under maintenance' : status === 'occupied' ? ', occupied' : ''}`}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={() => {
        if (!disabled) onSelectedChange?.(charger.id);
      }}
      style={{
        minHeight: unit(layout.chargerCardMinHeight),
        paddingHorizontal: unit(12),
        paddingVertical: unit(9),
        borderRadius: unit(10),
        borderWidth: 1,
        borderColor: '#e1e5e8',
        backgroundColor: selected && !disabled
          ? STATION_VARIANT_COLORS.selectedChargerPoint
          : '#ffffff',
        opacity: disabled ? 0.5 : 1,
        shadowColor: '#17384d',
        shadowOffset: { width: 0, height: unit(1) },
        shadowOpacity: 0.06,
        shadowRadius: unit(3),
        elevation: 1,
      }}
    >
      <View
        style={{
          minHeight: unit(34),
          paddingBottom: unit(5),
          borderBottomWidth: 1,
          borderBottomColor: '#eceeef',
        }}
      >
        {status ? (
          <ChargerPointStatus
            status={status}
            fontsLoaded={fontsLoaded}
            unit={unit}
          />
        ) : null}
        <Text
          style={{
            marginTop: unit(1),
            color: '#07517b',
            fontFamily: fontsLoaded ? FONT_FAMILIES.primaryDisplay : undefined,
            fontSize: unit(12),
            lineHeight: unit(16),
          }}
        >
          {charger.name}
        </Text>
      </View>

      <View
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          paddingTop: unit(7),
        }}
      >
        <ChargerSpecColumn
          label="OUTPUT"
          value={charger.output}
          unit={unit}
          labelFont={mediumFont}
          font={semiboldFont}
        />
        <ChargerSpecColumn
          label="PRICE/KWH"
          value={`₱${charger.pricePerKwh.toFixed(2)}`}
          unit={unit}
          labelFont={mediumFont}
          font={fontsLoaded ? FONT_FAMILIES.primaryDisplay : undefined}
        />
        <ChargerSpecColumn
          label="SLOTS"
          value={`${charger.availableSlots}/${charger.totalSlots}`}
          unit={unit}
          labelFont={mediumFont}
          font={fontsLoaded ? FONT_FAMILIES.primaryDisplay : undefined}
        />
        <View style={{ flex: 1.35, minWidth: 0 }}>
          <Text
            numberOfLines={1}
            style={{
              color: '#42494d',
              fontFamily: mediumFont,
              fontSize: unit(8),
              lineHeight: unit(15),
            }}
          >
            CONNECTOR
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: unit(3),
              marginTop: unit(3),
            }}
          >
            <PlugZap size={unit(11)} color="#323a3f" />
            <Text
              numberOfLines={1}
              style={{
                flexShrink: 1,
                color: '#164e73',
                fontFamily: mediumFont,
                fontSize: unit(10),
                lineHeight: unit(15),
              }}
            >
              {charger.connector}
            </Text>
            <Zap size={unit(10)} color="#323a3f" />
          </View>
        </View>
      </View>
    </Pressable>
  );
}
