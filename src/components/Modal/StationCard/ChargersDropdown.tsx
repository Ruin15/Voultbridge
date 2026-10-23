import { useState } from 'react';
import { ChevronDown } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import ChargersDropdownContent from './ChargersDropdownContent';

type ChargersDropdownProps = {
  unit: (value: number) => number;
  fontsLoaded: boolean;
};

// Station card header for the charger details section.
export default function ChargersDropdown({
  unit,
  fontsLoaded,
}: ChargersDropdownProps) {
  const regularFont = fontsLoaded ? 'Poppins_400Regular' : undefined;
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <View>
      {/* Expandable Chargers section heading. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Chargers"
        accessibilityState={{ expanded: isExpanded }}
        onPress={() => setIsExpanded((expanded) => !expanded)}
        style={{
          // height: unit(40),
          // flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: unit(16),
          paddingBottom: unit(16),
          borderWidth: 1,
          borderColor: 'red',
        }}
      >
        <Text
          style={{
            color: '#8b8d90',
            fontFamily: regularFont,
            fontSize: unit(12),
            lineHeight: unit(12),
          }}
        >
          CHARGERS
        </Text>
        <ChevronDown
          size={unit(18)}
          color="#323a3f"
          strokeWidth={2}
          style={{ transform: [{ rotate: isExpanded ? '0deg' : '-90deg' }] }}
        />
      </Pressable>

      {/* Expanded charger content stays in the card's normal layout flow. */}
      {isExpanded ? (
        <ChargersDropdownContent unit={unit} fontsLoaded={fontsLoaded} />
      ) : null}
    </View>
  );
}