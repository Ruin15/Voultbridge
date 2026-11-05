import type { BlurViewProps } from 'expo-blur';
import { createContext, useContext, type ReactNode } from 'react';

export type RegisterBlurTarget = (target: BlurViewProps['blurTarget']) => () => void;

export const NavigationBlurTargetContext = createContext<RegisterBlurTarget | null>(null);

export function NavigationBlurTargetProvider({
  children,
  value,
}: {
  children: ReactNode;
  value: RegisterBlurTarget;
}) {
  return (
    <NavigationBlurTargetContext.Provider value={value}>
      {children}
    </NavigationBlurTargetContext.Provider>
  );
}

export function useRegisterNavigationBlurTarget() {
  const registerBlurTarget = useContext(NavigationBlurTargetContext);
  if (!registerBlurTarget) {
    throw new Error('useRegisterNavigationBlurTarget must be used within NavigationShell');
  }
  return registerBlurTarget;
}
