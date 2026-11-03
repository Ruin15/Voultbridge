import type { Href } from 'expo-router';
import {
  Inbox,
  MapPin,
  QrCode,
  UserRound,
  Zap,
} from 'lucide-react-native';

export const navigationTabs = [
  { label: 'Stations', route: '/' as Href, Icon: MapPin },
  { label: 'Sessions', route: '/sessions' as Href, Icon: Zap },
  { label: 'Scan', route: '/scan' as Href, Icon: QrCode },
  { label: 'Inbox', route: '/inbox' as Href, Icon: Inbox },
  { label: 'Account', route: '/account' as Href, Icon: UserRound },
] as const;

export type NavigationTab = (typeof navigationTabs)[number];
export type NavigationTabLabel = NavigationTab['label'];

