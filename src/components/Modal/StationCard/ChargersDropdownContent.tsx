import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  type SharedValue,
} from 'react-native-reanimated';
import type { Station } from '../../../types/station';
import { getChargerPointStatus } from '../../../utils/station';
import ChargerPointCard from './components/ChargerPointCard';
import StationPhotos from './components/StationPhotos';

type ChargersDropdownContentProps = {
  station: Station;
  unit: (value: number) => number;
  fontsLoaded: boolean;
  expanded: boolean;
  progress: SharedValue<number>;
  viewportHeight: number;
  onContentSizeChange: (height: number) => void;
};

export default function ChargersDropdownContent({
  station,
  unit,
  fontsLoaded,
  expanded,
  progress,
  viewportHeight,
  onContentSizeChange,
}: ChargersDropdownContentProps) {
  const [contentWidth, setContentWidth] = useState(0);
  const reducedMotion = useReducedMotion();
  const viewportStyle = useAnimatedStyle(
    () => ({
      height: interpolate(
        progress.get(),
        [0, 1],
        [0, viewportHeight],
        Extrapolation.CLAMP,
      ),
    }),
    [progress, viewportHeight],
  );
  const unfoldStyle = useAnimatedStyle(
    () => {
      const currentProgress = interpolate(
        progress.get(),
        [0, 1],
        [0, 1],
        Extrapolation.CLAMP,
      );

      return {
        opacity: interpolate(
          currentProgress,
          [0, 0.25],
          [0, 1],
          Extrapolation.CLAMP,
        ),
        transformOrigin: [contentWidth / 2, 0, 0],
        transform: [
          { perspective: 1000 },
          {
            rotateX: `${interpolate(
              currentProgress,
              [0, 1],
              [reducedMotion ? 0 : -80, 0],
              Extrapolation.CLAMP,
            )}deg`,
          },
        ],
      };
    },
    [contentWidth, progress, reducedMotion],
  );

  return (
    <Animated.View
      pointerEvents={expanded ? 'auto' : 'none'}
      style={[
        {
          overflow: 'hidden',
          flexShrink: 0,
        },
        viewportStyle,
      ]}
    >
      <Animated.View
        onLayout={(event) => setContentWidth(event.nativeEvent.layout.width)}
        style={[{ flex: 1 }, unfoldStyle]}
      >
        <ScrollView
          key={station.id}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={(_, height) => onContentSizeChange(height)}
          contentContainerStyle={{
            paddingBottom: unit(16),
            gap: unit(8),
          }}
          style={{ flex: 1 }}
        >
          <StationPhotos stationId={station.id} unit={unit} />

          <View style={{ gap: unit(8) }}>
            {station.chargers.map((charger) => (
              <ChargerPointCard
                key={charger.id}
                charger={charger}
                status={getChargerPointStatus(charger)}
                fontsLoaded={fontsLoaded}
                unit={unit}
              />
            ))}
          </View>
        </ScrollView>
      </Animated.View>
    </Animated.View>
  );
}
