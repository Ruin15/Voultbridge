import { createContext } from 'react';
import type { NavigationMetrics } from './navigationMetrics.types';

export const NavigationMetricsContext = createContext<NavigationMetrics | null>(
  null,
);
