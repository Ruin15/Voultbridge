import { FONT_FAMILIES } from '@/constants/fonts';
import { Switch } from '@/components/ui/switch';
import { Text, View } from 'react-native';

type FilterSettingsProps = {
  openedOnly: boolean;
  availableOnly: boolean;
  onOpenedOnlyChange: (value: boolean) => void;
  onAvailableOnlyChange: (value: boolean) => void;
  fontsLoaded: boolean;
  unit: (value: number) => number;
};

export default function FilterSettings({
  openedOnly,
  availableOnly,
  onOpenedOnlyChange,
  onAvailableOnlyChange,
  fontsLoaded,
  unit,
}: FilterSettingsProps) {
  const labelStyle = {
    color: '#323a3f',
    flex: 1,
    fontFamily: fontsLoaded ? FONT_FAMILIES.secondaryRegular : undefined,
    fontSize: unit(14),
    lineHeight: unit(20),
  } as const;

  const switchStyle = {
    transform: [{ scaleX: 1 }, { scaleY: 1 }],
    marginHorizontal: unit(-5),
  } as const;

  return (
    <View style={{ marginTop: unit(20) }}>
      <Text
        style={{
          color: '#323a3f',
          fontFamily: fontsLoaded ? FONT_FAMILIES.primaryDisplay : undefined,
          fontSize: unit(14),
          lineHeight: unit(20),
          letterSpacing: unit(1),
          textTransform: 'uppercase',
        }}
      >
        Settings
      </Text>
      <View
        style={{
          marginTop: unit(8),
          borderWidth: 1,
          borderColor: 'rgba(50,58,63,0.08)',
          borderRadius: unit(12),
          backgroundColor: '#ffffff',
        }}
      >
      <View
        style={{
          minHeight: unit(44),
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: unit(8),
          padding: unit(12),
          borderBottomWidth: 1,
          borderBottomColor: 'rgba(50,58,63,0.08)',
        }}
      >
        <Text style={labelStyle}>Show only opened</Text>
        <Switch
          accessibilityLabel="Show only opened"
          value={openedOnly}
          onValueChange={onOpenedOnlyChange}
          trackColor={{ false: '#cbced4', true: '#0178cf' }}
          thumbColor="#ffffff"
          ios_backgroundColor="#cbced4"
          style={switchStyle}
        />
      </View>
      <View
        style={{
          minHeight: unit(44),
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: unit(8),
          padding: unit(12),
        }}
      >
        <Text style={labelStyle}>Show only available locations</Text>
        <Switch
          accessibilityLabel="Show only available locations"
          value={availableOnly}
          onValueChange={onAvailableOnlyChange}
          trackColor={{ false: '#cbced4', true: '#0178cf' }}
          thumbColor="#ffffff"
          ios_backgroundColor="#cbced4"
          style={switchStyle}
        />
      </View>
      </View>
    </View>
  );
}
