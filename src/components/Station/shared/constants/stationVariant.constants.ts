export const STATION_VARIANT_LAYOUT = {
  card: {
    actionsGap: 8,
    actionsMarginTop: 4,
    actionMinHeight: 40,
    actionPaddingHorizontal: 8,
    actionBorderRadius: 24,
    actionFontSize: 8,
    actionLineHeight: 20,
    chargerCardMinHeight: 108,
  },
  screen: {
    actionsGap: 12,
    actionsMarginTop: 0,
    actionMinHeight: 40,
    actionPaddingHorizontal: 12,
    actionBorderRadius: 100,
    actionFontSize: 8,
    actionLineHeight: 20,
    chargerCardMinHeight: 108,
  },
} as const;

export const STATION_VARIANT_COLORS = {
  selectedChargerPoint: '#d8e7f1',
} as const;

export const STATION_ACTION_ENTER_DURATION_MS = 450;
export const STATION_ACTION_EXIT_DURATION_MS = 200;
export const STATION_ACTION_LAYOUT_DURATION_MS = 280;
export const STATION_ACTION_REVEAL_DURATION_MS = 260;
export const STATION_ACTION_DIRECTIONS_SELECTED_FLEX = 0.55;