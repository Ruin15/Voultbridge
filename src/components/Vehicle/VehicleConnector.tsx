import { FONT_FAMILIES } from '@/constants/fonts';
import { Text } from 'react-native';

type VehicleConnectorProps = {
  connector: string;
  unit: (value: number) => number;
  fontsLoaded: boolean;
};

// Displays a vehicle's connector type.
export default function VehicleConnector({
  connector,
  unit,
  fontsLoaded,
}: VehicleConnectorProps) {
  const displayFont = fontsLoaded ? FONT_FAMILIES.primaryDisplay : undefined;

  return (
    <Text
      numberOfLines={1}
      style={{
        color: '#323A3F',
        opacity: 0.5,
        fontFamily: displayFont,
        fontSize: unit(12),
        lineHeight: unit(15),
      }}
    >
      {connector}
    </Text>
  );
}