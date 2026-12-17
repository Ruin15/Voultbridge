import type { BlurViewProps } from 'expo-blur';
import { usePathname, useRouter } from 'expo-router';
import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { View } from 'react-native';
import { useResponsiveUnit } from '../../responsiveDesign/responsiveDesign';
import NavBar from './NavBar';
import { navigationTabs, type NavigationTabLabel } from './navigationTabs';
import { NavigationMetricsProvider } from '../../context/NavigationMetricsContext';

type RegisterBlurTarget = (target: BlurViewProps['blurTarget']) => () => void;

export const NavigationBlurTargetContext = createContext<RegisterBlurTarget | null>(null);

export function useRegisterNavigationBlurTarget() {
  const registerBlurTarget = useContext(NavigationBlurTargetContext);
  if (!registerBlurTarget) {
    throw new Error('useRegisterNavigationBlurTarget must be used within NavigationShell');
  }
  return registerBlurTarget;
}

export default function NavigationShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { unit } = useResponsiveUnit();
  const [mapBlurTarget, setMapBlurTarget] = useState<BlurViewProps['blurTarget']>();
  const currentBlurTarget = useRef<BlurViewProps['blurTarget']>(undefined);
  const routeTab = navigationTabs.find((tab) => tab.route === pathname)?.label;
  const registerBlurTarget = useCallback<RegisterBlurTarget>((target) => {
    currentBlurTarget.current = target;
    setMapBlurTarget(target);

    return () => {
      if (currentBlurTarget.current === target) {
        currentBlurTarget.current = undefined;
        setMapBlurTarget(undefined);
      }
    };
  }, []);

  const setActiveTab = useCallback((label: NavigationTabLabel) => {
    const destination = navigationTabs.find((tab) => tab.label === label);
    if (destination && destination.route !== pathname) {
      router.replace(destination.route);
    }
  }, [pathname, router]);

  return (
    <NavigationMetricsProvider>
      <NavigationBlurTargetContext.Provider value={registerBlurTarget}>
        <View style={{ flex: 1,  }}>
          {children}
          <NavBar
            unit={unit}
            tabs={navigationTabs}
            mapBlurTarget={mapBlurTarget}
            activeTab={routeTab ?? ''}
            setActiveTab={setActiveTab}
            visible={routeTab !== undefined}
          />
        </View>
      </NavigationBlurTargetContext.Provider>
    </NavigationMetricsProvider>
  );
}
