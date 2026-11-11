import { useState, type ReactNode } from 'react';
import { NavigationMetricsContext } from './NavigationMetricsContext';

export default function NavigationMetricsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [tabBarHeight, setTabBarHeight] = useState(0);

  return (
    <NavigationMetricsContext.Provider
      value={{ tabBarHeight, setTabBarHeight }}
    >
      {children}
    </NavigationMetricsContext.Provider>
  );
}
