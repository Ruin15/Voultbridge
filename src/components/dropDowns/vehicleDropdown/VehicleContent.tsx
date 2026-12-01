import { View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { AnimatedScrollView } from '@/components/ui/AnimatedScrollView';
import { VehicleRow, type VehicleOption } from './components/VehicleRow';
import {
  ADD_HIDE_THRESHOLD_RATIO,
  ADD_SLIDE_RATIO,
  MAX_SLOTS,
  PANEL_CORNER_RADIUS_UNITS,
  UNFOLD_PERSPECTIVE,
  UNFOLD_START_ANGLE_DEG,
  VEHICLE_MENU_PANEL_Z_INDEX,
  VEHICLE_MENU_COLORS,
} from './constants/vehicleMenu.constants';
import AddVehicle from './AddVehicle';

type VehicleContentProps = {
  unit: (value: number) => number;
  vehicles: VehicleOption[];
  selectedVehicleId: string;
  fontsLoaded: boolean;
  panelWidth: number;
  panelLeft: number;
  panelPositionLeft: number;
  panelPositionTop: number;
  panelHeight: number;
  rowHeight: number;
  canScroll: boolean;
  isReady: boolean;
  progress: SharedValue<number>;
  isOpen: boolean;
  triggerWidth: number;
  triggerHeight: number;
  activatingId: string | null;
  activationGeneration: number;
  onFirstRowLayout: (event: LayoutChangeEvent) => void;
  onSelect: (vehicleId: string) => void;
  onCheckFinish: (generation: number) => void;
  onAddVehicle?: () => void;
};

// Vehicle dropdown contents and selection actions.
export default function VehicleContent({
  unit,
  vehicles,
  selectedVehicleId,
  fontsLoaded,
  panelWidth,
  panelLeft,
  panelPositionLeft,
  panelPositionTop,
  panelHeight,
  rowHeight,
  canScroll,
  isReady,
  progress,
  isOpen,
  triggerWidth,
  triggerHeight,
  activatingId,
  activationGeneration,
  onFirstRowLayout,
  onSelect,
  onCheckFinish,
  onAddVehicle,
}: VehicleContentProps) {
  const reducedMotion = useReducedMotion();
  const scrollY = useSharedValue(0);
  const panelCornerRadius = unit(PANEL_CORNER_RADIUS_UNITS);
  const transformOriginX = -panelLeft + triggerWidth / 2;
  const outerAnimatedStyle = useAnimatedStyle(() => {
    const clampedProgress = interpolate(
      progress.get(),
      [0, 1],
      [0, 1],
      Extrapolation.CLAMP
    );

    return {
      opacity: isReady
        ? interpolate(
            clampedProgress,
            [0, 0.25],
            [0, 1],
            Extrapolation.CLAMP
          )
        : 0,
    };
  });
  const innerAnimatedStyle = useAnimatedStyle(() => {
    const clampedProgress = interpolate(
      progress.get(),
      [0, 1],
      [0, 1],
      Extrapolation.CLAMP
    );

    return {
      transformOrigin: [transformOriginX, 0, 0],
      transform: [
        { perspective: UNFOLD_PERSPECTIVE },
        {
          rotateX: `${interpolate(
            clampedProgress,
            [0, 1],
            [reducedMotion ? 0 : -UNFOLD_START_ANGLE_DEG, 0],
            Extrapolation.CLAMP
          )}deg`,
        },
        {
          scaleX: interpolate(
            clampedProgress,
            [0, 1],
            [reducedMotion ? 1 : triggerWidth / panelWidth, 1],
            Extrapolation.CLAMP
          ),
        },
      ],
      borderRadius: interpolate(
        clampedProgress,
        [0, 1],
        [triggerHeight / 2, panelCornerRadius],
        Extrapolation.CLAMP
      ),
      backgroundColor: interpolateColor(
        clampedProgress,
        [0, 1],
        [VEHICLE_MENU_COLORS.glass, VEHICLE_MENU_COLORS.surface]
      ),
    };
  });
  const addOverlayAnimatedStyle = useAnimatedStyle(() => {
    if (rowHeight <= 0) {
      return {
        opacity: 0,
        transform: [{ translateY: 0 }],
        pointerEvents: 'none',
      };
    }

    const currentScrollY = scrollY.get();
    const hideThreshold = ADD_HIDE_THRESHOLD_RATIO * rowHeight;

    return {
      opacity: interpolate(
        currentScrollY,
        [0, hideThreshold],
        [1, 0],
        Extrapolation.CLAMP
      ),
      transform: [
        {
          translateY: interpolate(
            currentScrollY,
            [0, hideThreshold],
            [0, ADD_SLIDE_RATIO * rowHeight],
            Extrapolation.CLAMP
          ),
        },
      ],
      pointerEvents: currentScrollY < hideThreshold ? 'auto' : 'none',
    };
  });

  // Vehicle dropdown panel container.
  return (
    <Animated.View
      pointerEvents={isReady && isOpen ? 'auto' : 'none'}
      style={[
        {
          position: 'absolute',
          left: panelPositionLeft,
          top: panelPositionTop,
          width: panelWidth,
          zIndex: VEHICLE_MENU_PANEL_Z_INDEX,
          elevation: 7,

        },
        outerAnimatedStyle,
      ]}
    >
      {/* Vehicle options card. */}
      <Animated.View
        style={[
          {
            overflow: 'hidden',
            height: panelHeight,
            borderRadius: panelCornerRadius,
            borderWidth: 1,
            borderColor: VEHICLE_MENU_COLORS.border,
            backgroundColor: VEHICLE_MENU_COLORS.surface,
          },
          innerAnimatedStyle,
        ]}
      >
            
        <View style={{ height: panelHeight  }}>
          <AnimatedScrollView
            scrollY={scrollY}
            style={{ height: panelHeight }}
            scrollEnabled={canScroll}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
            
          >
            {vehicles.map((vehicle, index) => {
              const isSelected = vehicle.id === selectedVehicleId;

              return (
                <VehicleRow
                  key={vehicle.id}
                  unit={unit}
                  vehicle={vehicle}
                  isSelected={isSelected}
                  isActivating={vehicle.id === activatingId}
                  activationGeneration={activationGeneration}
                  fontsLoaded={fontsLoaded}
                  scrollY={scrollY}
                  rowHeight={rowHeight}
                  viewportHeight={panelHeight}
                  itemWidth={panelWidth}
                  index={index}
                  onLayout={index === 0 ? onFirstRowLayout : undefined}
                  onSelect={onSelect}
                  onCheckFinish={onCheckFinish}

                />
              );
            })}
            {vehicles.length === MAX_SLOTS ? (
              <View
                style={{ height: ADD_HIDE_THRESHOLD_RATIO * rowHeight }}
              />
            ) : null}
          </AnimatedScrollView>
          <Animated.View
            style={[
              {
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: rowHeight,
                backgroundColor: VEHICLE_MENU_COLORS.surface,
              },
              addOverlayAnimatedStyle,
            ]}
          >
            <AddVehicle
              unit={unit}
              fontsLoaded={fontsLoaded}
              onPress={onAddVehicle}
            />
          </Animated.View>
        </View>
      </Animated.View>
    </Animated.View>
  );
}
