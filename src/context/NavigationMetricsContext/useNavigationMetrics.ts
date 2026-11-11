import { useContext } from 'react';
import { NavigationMetricsContext } from './NavigationMetricsContext';

export default function useNavigationMetrics() {
  const metrics = useContext(NavigationMetricsContext);
  if (!metrics) {
    throw new Error('useNavigationMetrics must be used within NavigationMetricsProvider');
  }
  return metrics;
}
