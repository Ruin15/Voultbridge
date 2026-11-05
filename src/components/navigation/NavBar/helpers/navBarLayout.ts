import {
  BAR_H_BASE,
  SCAN_RAISE_BASE,
} from '../constants/navBar.constants';

type NavBarLayoutMetrics = {
  iconContainer: number;
  glyphSize: number;
  gap: number;
  labelLineHeight: number;
};

export function getNavBarLayout(
  unit: (value: number) => number,
  {
    iconContainer,
    glyphSize,
    gap,
    labelLineHeight,
  }: NavBarLayoutMetrics,
) {
  const barH = unit(BAR_H_BASE);
  const scanRaise = unit(SCAN_RAISE_BASE);
  const glyphTopInset = (iconContainer - glyphSize) / 2;
  const visibleH = glyphSize + glyphTopInset + gap + labelLineHeight;
  const pad = (barH - visibleH) / 2;
  const scanButtonSize = Math.round(scanRaise + barH - pad - gap - labelLineHeight);
  const overhang = Math.max(0, scanButtonSize + gap + labelLineHeight + pad - barH);

  return { barH, scanButtonSize, overhang, pad };
}
