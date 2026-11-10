import type { ComponentRef, Ref } from 'react';
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';
import { DEFAULT_SCROLL_EVENT_THROTTLE } from './constants/animatedScrollView.constants';
import type { AnimatedScrollViewProps } from './types/animatedScrollView.types';

type AnimatedScrollViewComponentProps = AnimatedScrollViewProps & {
  ref?: Ref<ComponentRef<typeof Animated.ScrollView>>;
};

export default function AnimatedScrollView({
  ref,
  scrollY: providedScrollY,
  scrollEventThrottle = DEFAULT_SCROLL_EVENT_THROTTLE,
  ...props
}: AnimatedScrollViewComponentProps) {
  const internalScrollY = useSharedValue(0);
  const scrollY = providedScrollY ?? internalScrollY;
  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.set(event.contentOffset.y);
    },
  });

  // Caller-provided onScroll is unsupported; this component owns the handler.
  return (
    <Animated.ScrollView
      {...props}
      ref={ref}
      scrollEventThrottle={scrollEventThrottle}
      onScroll={onScroll}
      
    />
  );
}
