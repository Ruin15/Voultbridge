import { BlurTargetView, type BlurViewProps } from 'expo-blur';
import { memo } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet } from 'react-native';
import { MOCK_STATIONS } from '../../constants/station.constants';
import StationIndicatorBtn from '../buttons/stationIndicatorBtn/stationIndicatorBtn';

type MapCanvasProps = {
  blurTarget: NonNullable<BlurViewProps['blurTarget']>;
  selectedStationId: string | null;
  unit: (value: number) => number;
  onStationPress: (stationId: string) => void;
};

function MapCanvas({
  blurTarget,
  selectedStationId,
  unit,
  onStationPress,
}: MapCanvasProps) {
  return (
    <BlurTargetView ref={blurTarget} style={StyleSheet.absoluteFill}>
      <Image
        source={require('../../../assets/voltbridge/map.png')}
        resizeMode="cover"
        style={{
          position: 'absolute',
          width: unit(870),
          height: unit(1024),
          left: unit(-311),
          top: unit(-20),
        }}
      />
      {MOCK_STATIONS.map((station) => (
        <StationIndicatorBtn
          key={station.id}
          station={station}
          selected={selectedStationId === station.id}
          unit={unit}
          onPress={() => onStationPress(station.id)}
        />
      ))}
      <LinearGradient
        colors={['#0178cf', '#012d4d']}
        style={{
          position: 'absolute',
          left: unit(229 - 55 + 10),
          top: unit(488 - 81 + 10),
          width: unit(16),
          height: unit(16),
          borderRadius: unit(8),
          borderWidth: unit(1),
          borderColor: '#ced4da',
          shadowColor: '#000',
          shadowOpacity: 0.2,
          shadowRadius: unit(3),
          shadowOffset: { width: 0, height: unit(1) },
          elevation: 2,
        }}
      />
    </BlurTargetView>
  );
}

export default memo(MapCanvas);
