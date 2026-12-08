# MY_LOCATION_PLAN.md

Plan for the location flow behind `src/components/buttons/myLocationBtn/MyLocationBtn.tsx`, and for the pulse animation, which now belongs to the user location indicator on the map.

The map is now `react-native-maps`, not Mapbox. The final steps are in `PLAN/REACT_NATIVE_MAPS_PLAN.md`. Where the plans differ, that plan wins.

Part 1 was first built on the button, and Stage 5 moves it to the user indicator. Part 2 is built in Stage 5.

## Ground Rules

- Follow `AGENTS.md` and do not edit it. If it conflicts with the Figma design, `AGENTS.md` wins.
- Keep every code file at 150 lines or fewer, readable and clean.
- Use `lucide-react-native` for icons (the button already uses `Locate`).
- Use `useResponsiveUnit()` sizes through the existing `unit` prop. `unit` is a JS function, not a worklet. Calculate every size outside worklets.
- Use the installed `react-native-reanimated` for the pulse. Do not add an animation library.
- Take the pulse color from the app theme or color tokens that hold the VoltBridge brand color. Do not hard-code a hex value in the component. Read `AGENTS.md` first to find where tokens live.
- The map is `react-native-maps`. Do not build Mapbox. The map work is in `PLAN/REACT_NATIVE_MAPS_PLAN.md`.
- Do not change the button's size, position, border, or the `bottomOffset` rule.

## Part 1: Pulse Animation (Moved to the User Indicator)

The pulse was first built on the button. It now belongs to the user location indicator on the map, and it must be removed from the button. `REACT_NATIVE_MAPS_PLAN.md` Step C says how. The look and motion rules below still apply to the indicator.

### Look

- One soft circle grows from behind the user dot and fades from visible to fully transparent. Then it starts again.
- The fill is the brand color at low opacity. Do not use a border on the ring.
- The dot stays on top, sharp, and does not scale or fade.
- The pulse loops all the time, as long as the map screen is in view.

### Motion

- Use one shared value `progress` that goes from 0 to 1 with `withRepeat(withTiming(...), -1, false)`. Do not use `reverse`, so the circle always starts small again.
- Scale: `interpolate(progress, [0, 1], [SCALE_START, SCALE_END])`. Start values: 0.25 and 1.
- Opacity: `interpolate(progress, [0, 1], [OPACITY_START, 0])`. Start value for `OPACITY_START`: 0.45.
- Easing: `Easing.out(Easing.cubic)`, so the circle blows out fast and then slows as it fades.
- Duration: 1600 ms. Add a short rest of 400 ms between pulses (`withDelay` or a second timing step), so it breathes instead of flickering.
- Run everything with `useAnimatedStyle` on the UI thread. No `setState` per frame and no JS timers.
- Keep all numbers in the constants file: `PULSE_DURATION`, `PULSE_REST`, `SCALE_START`, `SCALE_END`, `OPACITY_START`, and the full ring size.

### Lifecycle (save battery)

- Stop the loop (`cancelAnimation`) and reset `progress` when the screen loses focus, when the app goes to the background, and when the component unmounts. Restart when it comes back.
- Use the focus hook of the navigation library already installed (check `AGENTS.md`) and `AppState`.
- If the phone has "reduce motion" on (`useReducedMotion` from Reanimated), do not loop. Show one still, soft ring at low opacity instead.

### Files

```
UserLocationMarker/                       // a suggestion, follow AGENTS.md layout
  UserLocationMarker.tsx                  // dot and ring on the map (small)
  components/LocationPulse/LocationPulse.tsx   // the animated ring only
  hooks/useLocationPulse.ts               // progress, loop, focus/background pause
  constants/userLocationMarker.constants.ts
  types/userLocationMarker.types.ts
```

- Move the pulse files out of `myLocationBtn/`. Do not copy them, and do not leave any pulse code in the button.
- `LocationPulse` takes `size` (a number, already calculated with `unit`) and the color. It does not call `useResponsiveUnit()` inside a worklet.
- Mark the ring `pointerEvents="none"`.

**Done when:** the ring blows out and fades in a loop around the user dot, pauses off-screen and in the background, no pulse code is left in `myLocationBtn`, and the button looks and sits exactly as it did before the pulse was added.

## Part 2: Real Location (Permission, GPS, Map Centering)

### Install

- The app has no location package yet. Install `expo-location` with `npx expo install expo-location`, so Expo picks the version for the current SDK. Do not change existing dependency versions. Do not use `--force` or `--legacy-peer-deps`.
- Add the `expo-location` config plugin to `app.json` with a clear permission text, for example: "VoltBridge uses your location to show nearby charging stations." Android needs only foreground (while using the app) permission. Do not ask for background location.
- If the package is not compatible with the installed Expo SDK, stop and report. Do not switch to another library silently.
- After installing, run `npx expo-doctor`, `npx tsc --noEmit -p tsconfig.check.json`, and `npm run lint`. Report any new errors.

### Hook: `hooks/useUserLocation.ts`

Return `{ status, locate }`. `REACT_NATIVE_MAPS_PLAN.md` Step C adds the latest `coords` and position watching to this same hook. Keep it as the one place for location.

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
- Never print, log, save, or send the coordinates. Keep them in memory only, and pass them to the caller and the user indicator.

### Button changes

- Add an `onLocate(coords: { latitude: number; longitude: number })` prop. Keep the `unit` prop.
- On press, call `locate()`. When a position comes back, call `onLocate(coords)`.
- The parent moves the map camera to the coordinates, as `REACT_NATIVE_MAPS_PLAN.md` Step D says: a travel animation, with no zoom change. Do not leave a `TODO` comment for this.
- The button has no pulse. Only the icon changes: normal color when `located` or `idle`, muted when `denied` or `error`. Keep the accessibility label, and update it for `denied` ("Allow location access").
- Do not show a long error on screen here. If an error message is needed, use the existing toast pattern in the app, one at a time.

### Files to add

```
src/components/buttons/myLocationBtn/hooks/useUserLocation.ts
```

If `MyLocationBtn.tsx` goes over 150 lines, split press handling into a small hook.

**Done when:** the permission is asked once when the map first opens (see `REACT_NATIVE_MAPS_PLAN.md`), tapping the button moves the camera to the position, and refused permission and GPS-off are handled without a crash.

## Assumed Details (Change If Needed)

- The pulse is on the user indicator, which shows only when location is allowed.
- One ring only. A second, delayed ring can be added later with a constant for the ring count.
- Foreground permission only. No background tracking.
- Names and folder layout above are suggestions.

## Verification Checklist

- [ ] `npx tsc --noEmit -p tsconfig.check.json` and `npm run lint` show no new errors.
- [ ] No file exceeds 150 lines.
- [ ] The ring grows from the user dot, fades to fully transparent, and restarts with a short rest.
- [ ] The dot does not scale, fade, or shift.
- [ ] No pulse code is left in `myLocationBtn`, and the button's size, position, and border are the same as before the pulse was added.
- [ ] The ring never blocks touches.
- [ ] The loop stops when the screen loses focus or the app goes to the background, and restarts after.
- [ ] With "reduce motion" on, the ring is still and does not loop.
- [ ] The pulse color comes from a theme token, not a hard-coded hex.
- [ ] The permission is asked once when the map first opens. Allowing it gives coordinates to the user indicator and to `onLocate`.
- [ ] Refusing permission does not crash. A tap on the button opens settings if it cannot be asked again.
- [ ] A second tap while locating is ignored.
- [ ] No coordinates are logged, saved, or sent.
- [ ] Checked on a small and a large phone, and on a low-end Android phone for smoothness.
