import { FONT_FAMILIES } from '@/constants/fonts';
import { Pressable, Text, View } from 'react-native';
import type { FilterSectionProps } from '../../types/filterDropdown.types';

export default function FilterSection({
  title,
  options,
  selectedOptions,
  onToggle,
  variant,
  fontsLoaded,
  unit,
}: FilterSectionProps) {
  const isConnectorSection = variant === 'connector';

  return (
    <View style={{ marginTop: isConnectorSection ? 0 : unit(20) }}>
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
        {title}
      </Text>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          rowGap: unit(8),
          marginTop: unit(8),
        }}
      >
        {options.map(({ id, label, Icon, multiline }) => {
          const selected = selectedOptions.includes(id);

          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={label}
              onPress={() => onToggle(id)}
              style={{
                width: isConnectorSection ? '22.5%' : '48.8%',
                minHeight: unit(isConnectorSection ? (multiline ? 75 : 63) : 40),
                flexDirection: isConnectorSection ? 'column' : 'row',
                alignItems: 'center',
                justifyContent: isConnectorSection ? 'center' : 'flex-start',
                gap: unit(isConnectorSection ? 6 : 8),
                paddingHorizontal: unit(isConnectorSection ? 8 : 12),
                paddingVertical: unit(isConnectorSection ? 8 : 0),
                borderRadius: unit(12),
                borderWidth: 1,
                borderColor: selected
                  ? '#0178cf'
                  : `rgba(50,58,63,${isConnectorSection ? 0.12 : 0.08})`,
                backgroundColor: selected ? 'rgba(1,120,207,0.08)' : '#ffffff',
              }}
            >
              <Icon />
              <Text
                style={{
                  color: selected ? '#0178cf' : '#323a3f',
                  fontFamily: fontsLoaded ? FONT_FAMILIES.secondaryMedium : undefined,
                  fontSize: unit(isConnectorSection ? 10 : 12),
                  lineHeight: unit(isConnectorSection ? 15 : 20),
                  textAlign: isConnectorSection ? 'center' : 'left',
                  textTransform: 'uppercase',
                }}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
