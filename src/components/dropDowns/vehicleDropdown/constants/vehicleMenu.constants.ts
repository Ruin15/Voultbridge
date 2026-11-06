import type { WithSpringConfig } from 'react-native-reanimated';

// Each slot is one row; AddVehicle also occupies a slot.
export const MIN_SLOTS = 3;
export const MAX_SLOTS = 5;

// Palette copied from the vehicle menu and trigger.
export const VEHICLE_MENU_COLORS = {
  brand: '#0178cf',
  brandDark: '#003870',
  textPrimary: '#323a3f',
  textMuted: '#92979b',
  border: '#e3e6e8',
  rowDivider: '#e7e9eb',
  surface: '#ffffff',
  shadow: '#172b3a',
  glass: 'rgba(255,255,255,0.3)',
} as const;

// unit() converts this design value to screen units.
export const PANEL_CORNER_RADIUS_UNITS = 16;

// TUNE: opening spring response.
export const OPEN_SPRING: WithSpringConfig = {
  damping: 18,
  stiffness: 160,
  mass: 1,
};

// TUNE: opening duration; closing duration is derived from this ratio.
export const OPEN_DURATION_MS = 420;
export const CLOSE_DURATION_RATIO = 0.6;

export const REDUCED_MOTION_DURATION_MS = 120;

// TUNE: tap glow duration.
export const GLOW_DURATION_MS = 550;

// TUNE: selected check reveal duration.
export const CHECK_DURATION_MS = 350;

// Fraction of row width used as the entrance offset.
export const SLIDE_IN_DISTANCE_RATIO = 0.15;
export const SLIDE_IN_MIN_OPACITY = 0.3;

// AddVehicle hides fully after this fraction of a row is scrolled.
export const ADD_HIDE_THRESHOLD_RATIO = 0.5;

// Fraction of row height used for the AddVehicle hiding slide.
export const ADD_SLIDE_RATIO = 0.3;

// TUNE: initial menu unfold transform.
export const UNFOLD_START_ANGLE_DEG = 80;
export const UNFOLD_PERSPECTIVE = 1000;

// Scroll when vehicles exceed the visible slots other than AddVehicle.
export const SCROLL_THRESHOLD_VEHICLE_COUNT = MAX_SLOTS - 1;
