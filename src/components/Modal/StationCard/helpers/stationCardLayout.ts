import { WALLET_BUTTON_LAYOUT } from '../../../../constants/layout.constants';

type StationCardLayoutOptions = {
  availableHeight: number;
  topInset: number;
  bottomInset: number;
  tabBarHeight: number;
  headerHeight: number;
  actionsHeight: number;
  contentHeight: number;
  expanded: boolean;
  unit: (value: number) => number;
};

export function getStationCardLayout({
  availableHeight,
  topInset,
  bottomInset,
  tabBarHeight,
  headerHeight,
  actionsHeight,
  contentHeight,
  expanded,
  unit,
}: StationCardLayoutOptions) {
  const contentGap = unit(8);
  const edgeGap = unit(12);
  const verticalPadding = unit(16);
  const walletBottom =
    unit(WALLET_BUTTON_LAYOUT.bottom) +
    Math.max(0, bottomInset - unit(16));
  const bottomOffset = Math.max(
    tabBarHeight + bottomInset + edgeGap,
    walletBottom + unit(WALLET_BUTTON_LAYOUT.height) + edgeGap,
  );
  const maxCardHeight = Math.max(
    1,
    availableHeight - topInset - bottomOffset - edgeGap,
  );
  const fixedCardHeight =
    headerHeight +
    actionsHeight +
    verticalPadding * 2 +
    contentGap * 2;
  const scrollViewportHeight = expanded
    ? Math.min(
        contentHeight,
        Math.max(0, maxCardHeight - fixedCardHeight),
      )
    : 0;

  return {
    bottomOffset,
    maxCardHeight,
    minCardHeight: Math.min(unit(205), maxCardHeight),
    verticalPadding,
    contentGap,
    scrollViewportHeight,
  };
}
