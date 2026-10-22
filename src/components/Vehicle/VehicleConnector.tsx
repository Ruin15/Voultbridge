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
  const semiboldFont = fontsLoaded ? 'Poppins_600SemiBold' : undefined;

  return (
    <Text
      numberOfLines={1}
      style={{
        color: '#323A3F',
        opacity: 0.5,
        fontFamily: semiboldFont,
        fontSize: unit(14),
        lineHeight: unit(18),
      }}
    >
      {connector}
    </Text>
  );
}