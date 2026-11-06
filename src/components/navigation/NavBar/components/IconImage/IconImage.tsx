import type { NavigationTab } from '../../../navigationTabs';
import { NAV_BAR_COLORS, NAV_BAR_STROKE_WIDTHS } from '../../constants/navBar.constants';

type IconImageProps = {
  Icon: NavigationTab['Icon'];
  size: number;
  color?: string;
  strokeWidth?: number;
}

export default function IconImage({
  Icon,
  size,
  color = NAV_BAR_COLORS.icon,
  strokeWidth = NAV_BAR_STROKE_WIDTHS.scan,
}: IconImageProps) {
  return <Icon size={size} color={color} strokeWidth={strokeWidth} />;
}
