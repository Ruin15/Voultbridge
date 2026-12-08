import { View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  type SharedValue,
} from 'react-native-reanimated';
import type { Station } from '../../../types/station';
import { getChargerPointStatus } from '../../../utils/station';
import ChargerPointCard from './components/ChargerPointCard';
import StationGallery from '../../Station/shared/components/StationGallery';
import useChargersDropdownDrag from './hooks/useChargersDropdownDrag';

type ChargersDropdownContentProps = {
  station: Station;
  unit: (value: number) => number;
  fontsLoaded: boolean;
  expanded: boolean;
  progress: SharedValue<number>;
  viewportHeight: number;
  onContentSizeChange: (height: number) => void;
  onCollapse: (durationMs: number) => void;
  selectedChargerId: string | null;
  onSelectedChargerChange: (chargerId: string | null) => void;
  active?: boolean;
};

export default function ChargersDropdownContent({
  station,
  unit,
  fontsLoaded,
  expanded,
  progress,
  viewportHeight,
  onContentSizeChange,
  onCollapse,
  selectedChargerId,
  onSelectedChargerChange,
  active = true,
}: ChargersDropdownContentProps) {
  const reducedMotion = useReducedMotion();
  const slideDistance = unit(24);
  const { dragGesture, scrollGesture, scrollY } =
    useChargersDropdownDrag({
      progress,
      viewportHeight,
      onCollapse,
    });
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.set(event.contentOffset.y);
  });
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
        transform: [
          {
            translateY: interpolate(
              currentProgress,
              [0, 1],
              [reducedMotion ? 0 : slideDistance, 0],
              Extrapolation.CLAMP,
            ),
          },
        ],
      };
    },
    [progress, reducedMotion, slideDistance],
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
        style={[{ flex: 1 }, unfoldStyle]}
      >
        <GestureDetector gesture={dragGesture}>
          <Animated.View style={{ flex: 1 }}>
            <GestureDetector gesture={scrollGesture}>
              <Animated.ScrollView
                key={station.id}
                showsVerticalScrollIndicator={false}
                onScroll={onScroll}
                scrollEventThrottle={16}
                onContentSizeChange={(_, height) =>
                  onContentSizeChange(height)
                }
                contentContainerStyle={{
                  paddingBottom: unit(16),
                  gap: unit(8),
                }}
                style={{ flex: 1 }}
              >
                <StationGallery
                  stationId={station.id}
                  unit={unit}
                  isActive={active}
                  expanded={expanded}
                />

                <View style={{ gap: unit(8) }}>
                  {station.chargers.map((charger) => (
                    <ChargerPointCard
                      key={charger.id}
                      variant="card"
                      charger={charger}
                      status={getChargerPointStatus(charger)}
                      fontsLoaded={fontsLoaded}
                      unit={unit}
                      selected={selectedChargerId === charger.id}
                      onSelectedChange={(chargerId) =>
                        onSelectedChargerChange(
                          selectedChargerId === chargerId ? null : chargerId,
                        )
                      }
                    />
                  ))}
                </View>
              </Animated.ScrollView>
            </GestureDetector>
          </Animated.View>
        </GestureDetector>
      </Animated.View>
    </Animated.View>
  );
}
