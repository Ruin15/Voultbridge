# MY_LOCATION_PLAN.md

Plan for `src/components/buttons/myLocationBtn/MyLocationBtn.tsx`: a pulsing circle that blows out and fades (like Google Maps), plus the real location flow behind the button.

Do the work in two parts. Finish and verify Part 1 before starting Part 2.

## Ground Rules

- Follow `AGENTS.md` and do not edit it. If it conflicts with the Figma design, `AGENTS.md` wins.
- Keep every code file at 150 lines or fewer, readable and clean.
- Use `lucide-react-native` for icons (the button already uses `Locate`).
- Use `useResponsiveUnit()` sizes through the existing `unit` prop. `unit` is a JS function, not a worklet. Calculate every size outside worklets.
- Use the installed `react-native-reanimated` for the pulse. Do not add an animation library.
- Take the pulse color from the app theme or color tokens that hold the VoltBridge brand color. Do not hard-code a hex value in the component. Read `AGENTS.md` first to find where tokens live.
- Keep the map as it is today. Do not build Mapbox here. It is planned in `STATION_CAROUSEL_PLAN.md`.
- Do not change the button's size, position, border, or the `bottomOffset` rule. The pulse must not move or resize the button.

## Part 1: Pulse Animation

### Look

- One soft circle grows from behind the icon to the edge of the button, and fades from visible to fully transparent. Then it starts again.
- The circle stays **inside the button**. Clip it with the button's round shape (`overflow: 'hidden'` with the same `borderRadius`). Check this on both Android and iOS.
- The fill is the brand color at low opacity. Do not use a border on the ring.
- The icon stays on top, sharp, and does not scale or fade.
- The pulse loops all the time, as long as the map screen is in view.

### Motion

- Use one shared value `progress` that goes from 0 to 1 with `withRepeat(withTiming(...), -1, false)`. Do not use `reverse`, so the circle always starts small again.
- Scale: `interpolate(progress, [0, 1], [SCALE_START, SCALE_END])`. Start values: 0.25 and 1.
- Opacity: `interpolate(progress, [0, 1], [OPACITY_START, 0])`. Start value for `OPACITY_START`: 0.45.
- Easing: `Easing.out(Easing.cubic)`, so the circle blows out fast and then slows as it fades.
- Duration: 1600 ms. Add a short rest of 400 ms between pulses (`withDelay` or a second timing step), so it breathes instead of flickering.
- Run everything with `useAnimatedStyle` on the UI thread. No `setState` per frame and no JS timers.
- Keep all numbers in `constants/myLocationBtn.constants.ts`: `PULSE_DURATION`, `PULSE_REST`, `SCALE_START`, `SCALE_END`, `OPACITY_START`.

### Lifecycle (save battery)

- Stop the loop (`cancelAnimation`) and reset `progress` when the screen loses focus, when the app goes to the background, and when the component unmounts. Restart when it comes back.
- Use the focus hook of the navigation library already installed (check `AGENTS.md`) and `AppState`.
- If the phone has "reduce motion" on (`useReducedMotion` from Reanimated), do not loop. Show one still, soft ring at low opacity instead.

### Files

```
src/components/buttons/myLocationBtn/
  MyLocationBtn.tsx                 // button shell, press handling (small)
  components/LocationPulse.tsx      // the animated ring only
  hooks/useLocationPulse.ts         // progress, loop, focus/background pause
  constants/myLocationBtn.constants.ts  // sizes, colors, timing, styles
  types/myLocationBtn.types.ts
```

- Move the inline styles of the current button into the constants file as a function of `unit`, so `MyLocationBtn.tsx` stays short.
- `LocationPulse` takes `size` (a number, already calculated with `unit`) and the color. It does not call `useResponsiveUnit()` inside a worklet.
- Mark the ring `pointerEvents="none"` so it never blocks the press.

**Done when:** the ring blows out and fades in a loop, stays inside the button, does not block taps, pauses off-screen and in the background, and the button looks and sits exactly as before.

## Part 2: Real Location (Permission, GPS, Map Centering)

### Install

- The app has no location package yet. Install `expo-location` with `npx expo install expo-location`, so Expo picks the version for the current SDK. Do not change existing dependency versions. Do not use `--force` or `--legacy-peer-deps`.
- Add the `expo-location` config plugin to `app.json` with a clear permission text, for example: "VoltBridge uses your location to show nearby charging stations." Android needs only foreground (while using the app) permission. Do not ask for background location.
- If the package is not compatible with the installed Expo SDK, stop and report. Do not switch to another library silently.
- After installing, run `npx expo-doctor`, `npx tsc --noEmit -p tsconfig.check.json`, and `npm run lint`. Report any new errors.

### Hook: `hooks/useUserLocation.ts`

Return `{ status, locate }`.

| Status | Meaning |
| --- | --- |
| `idle` | Nothing asked yet |
| `locating` | Waiting for the GPS |
| `located` | Position found |
| `denied` | Permission refused |
| `error` | GPS off or failed |

- `locate()` does this in order:
  1. Check the permission (`getForegroundPermissionsAsync`). If it is not granted, ask with `requestForegroundPermissionsAsync`.
  2. If the permission is refused and cannot be asked again, open the phone's settings with `Linking.openSettings()`.
  3. Read a quick position with `getLastKnownPositionAsync`, if there is one, and send it right away so the map moves without waiting.
  4. Read a fresh position with `getCurrentPositionAsync` (balanced accuracy) and send it.
- Ignore a second tap while `locating`.
- Never print, log, or store the coordinates. Pass them only to the caller.

### Button changes

- Add an `onLocate(coords: { latitude: number; longitude: number })` prop. Keep the `unit` prop.
- On press, call `locate()`. When a position comes back, call `onLocate(coords)`.
- The map is still a static image, so the parent only keeps the callback for now. Mark the spot:

```ts
// TODO(MAPBOX): move the Mapbox Camera to these coordinates with an eased animation.
// Planned in STATION_CAROUSEL_PLAN.md. The map is still a static image.
```

- The pulse keeps looping in every status. Only the icon changes: normal color when `located` or `idle`, muted when `denied` or `error`. Keep the accessibility label, and update it for `denied` ("Allow location access").
- Do not show a long error on screen here. If an error message is needed, use the existing toast pattern in the app, one at a time.

### Files to add

```
src/components/buttons/myLocationBtn/hooks/useUserLocation.ts
```

If `MyLocationBtn.tsx` goes over 150 lines, split press handling into a small hook.

**Done when:** tapping asks for permission once, finds the position, calls `onLocate`, handles refused permission and GPS-off without a crash, and the pulse keeps looping the whole time.

## Assumed Details (Change If Needed)

- The pulse loops even when the location permission is refused.
- One ring only. A second, delayed ring can be added later with a constant for the ring count.
- Foreground permission only. No background tracking.
- The blue user dot on the map is not part of this plan. Mapbox's `LocationPuck` can show it later in `STATION_CAROUSEL_PLAN.md`.
- Names and folder layout above are suggestions.

## Verification Checklist

- [ ] `npx tsc --noEmit -p tsconfig.check.json` and `npm run lint` show no new errors.
- [ ] No file exceeds 150 lines.
- [ ] The ring grows from the icon, fades to fully transparent, and restarts with a short rest.
- [ ] The ring stays inside the round button on Android and iOS.
- [ ] The icon does not scale, fade, or shift.
- [ ] The button's size, position, and border are the same as before.
- [ ] The ring never blocks taps on the button.
- [ ] The loop stops when the screen loses focus or the app goes to the background, and restarts after.
- [ ] With "reduce motion" on, the ring is still and does not loop.
- [ ] The pulse color comes from a theme token, not a hard-coded hex.
- [ ] First tap asks for location permission. Allowing it calls `onLocate` with coordinates.
- [ ] Refusing permission does not crash. A second tap opens settings if it cannot be asked again.
- [ ] A second tap while locating is ignored.
- [ ] No coordinates are logged or stored.
- [ ] The `TODO(MAPBOX)` comment is present.
- [ ] Checked on a small and a large phone, and on a low-end Android phone for smoothness.
