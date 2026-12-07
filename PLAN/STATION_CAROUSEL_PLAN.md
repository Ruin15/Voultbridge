# STATION_CAROUSEL_PLAN.md

Separate plan for a Mapbox map and swiping between nearby stations. It is the phase after `STATION_PLAN.md`. Do not start it until every phase in `STATION_PLAN.md` is finished and verified. It also includes `MY_LOCATION_PLAN.md`, a connected plan for the location button (see Related Plan).

## Goal

1. Replace the static map image with a clean Mapbox map. It shows only the base map with name labels, so the station pins stand out.
2. Put `StationCard`s in a swipeable row. As the user swipes, the map moves from one station to the next. The motion slides left to right and right to left as the user drags.
3. Make the location button pulse, find the user, and move the map to them. Show the user's location on the map. When a station card closes, the map goes back to the user.

**Reference (example only):** [Map Explorer](https://rn-carousel.dev/Examples/scenes/map-explorer). Copy its idea, not its code or names.

## Ground Rules

- Follow `AGENTS.md` and do not edit it. If it conflicts with the Figma design, `AGENTS.md` wins.
- Keep every code file at 150 lines or fewer, readable and clean.
- Keep the code backend-ready. Do not hard-code station data or coordinates.
- Use `lucide-react-native` for icons, and `useResponsiveUnit()` for sizes. It returns a JS function, not a worklet.
- Reuse the shared station code from `STATION_PLAN.md` Phase 1. Do not duplicate it.
- Do not change the behavior built in `STATION_PLAN.md`, except where this plan says so.
- Use Mapbox for the map. Do not use Google Maps.
- Follow the Order of Work below. Verify each step before starting the next.

## Related Plan: MY_LOCATION_PLAN.md

Implement `PLAN/MY_LOCATION_PLAN.md` as part of this plan, because the two are connected. It covers the pulse animation of `src/components/buttons/myLocationBtn/MyLocationBtn.tsx` and the real location flow behind it.

- Read the whole file before starting, and follow its ground rules and checklist.
- If the file is not in the `PLAN` folder, stop and ask. Do not rewrite it from memory.
- Its parts are called **MY_LOCATION Part 1** (pulse) and **MY_LOCATION Part 2** (location) in this plan, so they are not mixed up with the parts here.
- Where the two plans differ, `MY_LOCATION_PLAN.md` wins for the button, the pulse, and the permission flow. This plan wins for Mapbox.
- Part 3 below says how the two plans connect.

## Order of Work

1. Finish `STATION_PLAN.md`.
2. Part 1: install the dependencies.
3. MY_LOCATION Part 1: the pulse. It does not need the map, so do it before the map work.
4. Part 2: the Mapbox map.
5. Part 3: MY_LOCATION Part 2 (location), then connect it to the map.
6. Part 4: swipe between nearby stations.

## Part 1: Install Dependencies

The agent has permission to install the right version of each package below for this project. This is the planned exception to the no-new-dependency rule in `STATION_PLAN.md`. The gallery carousel in `STATION_PLAN.md` stays custom and is not changed.

**react-native-reanimated-carousel**

- The latest version found was 5.2.2. Check the current version when installing.
- Version 5 needs `react-native-reanimated` 4.1 or newer, `react-native-worklets` 0.5 or newer, and `react-native-gesture-handler` 2.9 or newer but below 4. Your versions (Reanimated 4.7.1, Worklets 0.13.0, Gesture Handler ~3.3.0) fit on paper. Confirm by reading the installed package's `peerDependencies`.
- Version 5 changed its API. It uses `itemSize` and `style` in place of `width` and `height`, `contentContainerStyle` in place of `containerStyle`, and `scheduleOnRN` in place of `runOnJS`. Read the [v5 migration guide](https://rn-carousel.dev/migration-v5) and write code for v5.
- Install with `npx expo install react-native-reanimated-carousel`. If that does not choose a version, use `npm install react-native-reanimated-carousel@^5`.

**@rnmapbox/maps**

- Install with `npx expo install @rnmapbox/maps`, and add its config plugin to `app.json` as its install guide says.
- It does not run in Expo Go. Plan on a development build (`expo run:android` / `expo run:ios`, or EAS).
- Read the current install guide first. Token setup has changed over time. The maintainers say the old download token is deprecated, and the app only needs a public access token at runtime, set with `Mapbox.setAccessToken`.
- Check that the version works with Expo SDK 58, React Native 0.88, and the New Architecture before building on it.

**Rules for installing**

- Do not change the versions of existing dependencies. Do not use `--force`, `--legacy-peer-deps`, or `npm audit fix`.
- If a package is not compatible, stop and report. Do not silently switch to another library.
- After installing, run `npx expo-doctor`, the type check, and the lint. Report any new errors.
- Do not install `expo-location` here. MY_LOCATION Part 2 installs it.

## Part 2: Mapbox Map

### Token

- The token is the variable `MAPBOX` in `token.env`.
- Never print, log, copy, or commit the token value, and never write it in code or in this plan. To check it, test only that the line exists and starts with `pk.`, without showing the rest.
- Use only a public token (starts with `pk.`) in the app. A secret token (starts with `sk.`) must never be in the app. If `MAPBOX` is a secret token, stop and tell the user.
- Make sure `token.env` is listed in `.gitignore`.
- Expo loads `.env`-style files by name and only exposes variables that start with `EXPO_PUBLIC_` to app code. As far as is known, `token.env` is not loaded by itself. Check the Expo environment variables docs, choose a way to load it (for example, in `app.config.ts`), and report the choice. Do not rename the user's `MAPBOX` variable without asking.
- Read the token in one place only, and call `Mapbox.setAccessToken` once at app start.

### Map style (clean map)

The map shows only the base map, place names, and street names. Everything else is removed so the station pins are the most noticeable thing on the screen.

- The user makes a custom style in Mapbox Studio, under the same account as the token. In it, keep land, water, place labels, and road labels. Hide the point of interest (amenity and business) labels and icons, transit, airport and natural-feature icons, and any other pins.
- The user gives the agent the style URL (`mapbox://styles/...`). Put it in one constants file, `MAP_STYLE_URL`, not in the component.
- If the style URL is missing, stop and ask. Do not fall back to a default Mapbox style, because it shows amenities.
- Mute the base colors in the style, so the pins stand out. This is a design choice to confirm with the user.

### Map component

- Build one `StationMap` component with the `MapView` and `Camera` from `@rnmapbox/maps`, using the style above.
- Hide the compass and scale bar. Keep the Mapbox logo and attribution visible, because the Mapbox terms require them. Move them with margins if they collide with the tab bar or the card.
- Disable rotation and pitch. Keep the first camera view fitted around the stations from the data. Do not hard-code coordinates.
- Show a plain background in the map's color until the style loads.
- Do not delete the static map image until the Mapbox map is verified on a device.
- Give the `Camera` one shared controller, for example a hook `useMapCamera`. Swiping (Part 4) and the location button (Part 3) both use it. Do not create two ways to move the camera.

### Station pins

- Show each station with `src/components/buttons/stationIndicatorBtn/stationIndicatorBtn`, placed on the map with `MarkerView`. It is the only pin on the map.
- Give it enough size and contrast against the muted map. Match the Figma design.
- Pins come from the station data. Do not hard-code them.
- If there are many stations, report the performance. Clustering belongs to a later plan.
- Keep the behavior from `STATION_PLAN.md`: tapping a pin opens its `StationCard`, tapping the open station's pin closes it, and tapping the map closes the card.

## Part 3: My Location

Do this after Part 2. MY_LOCATION Part 1 (the pulse) is already done at this point.

### Location flow

- Implement MY_LOCATION Part 2 as written: it installs `expo-location`, adds the permission text, builds `useUserLocation`, and adds the `onLocate` prop to the button.
- Keep its rules: foreground permission only, no background tracking, and never print, log, or store the coordinates.

### Connect it to the map

- The `MyLocationBtn` has a `TODO(MAPBOX)` comment. Replace it with the real call: the parent moves the Mapbox `Camera` to the coordinates with an eased animation, through the shared `useMapCamera` controller from Part 2.
- Once the comment is replaced, the checklist item in `MY_LOCATION_PLAN.md` about that comment no longer applies.
- Keep the zoom level in one constant, for example `LOCATION_ZOOM`.
- If the user is far from every station, still move to the user. Do not block it.

### Blue user dot

- Add the Mapbox `LocationPuck` to `StationMap` so the map shows where the user is.
- Show it only after the location permission is granted. The map reads the permission state from `useUserLocation`, or from `getForegroundPermissionsAsync`, and does not ask for the permission on its own.
- Keep it small and simple, so `stationIndicatorBtn` is still the most noticeable pin. The puck is not a station pin and does not count as an extra pin.
- The pulse on the button keeps looping while the puck is on screen, as `MY_LOCATION_PLAN.md` says.

## Part 4: Swipe Between Nearby Stations

### How the Reference Works

The example uses the `Carousel` component from `react-native-reanimated-carousel` with Reanimated. The reference page names these parts. Some names differ from the notes you gave.

| Part | In the reference | Use in this plan |
| --- | --- | --- |
| Card width | `itemSize` = screen width minus 72, so both neighbors peek in | Card width = screen width minus 72. Keep the 72 as a constant |
| Neighbor scale | `itemAnimation` scales neighbors to 0.94 | Same. Keep 0.94 as a constant |
| Map pan | A `progress` shared value pans the map on the UI thread, from the current place toward the next | Moves the Mapbox camera (see Map movement) |
| Pin growth | Scale = `1 + 0.4 * max(0, 1 - d)`, where `d` is the distance from `progress` to the pin, up to 1.4x | Same, on the `stationIndicatorBtn` pins |
| Pin tap | Calls `scrollTo({ index })` | Same, but see Pins |

### Map movement

- The Mapbox camera is a native view that is moved by commands. To my knowledge, a shared value cannot drive it on the UI thread, so the reference's pan cannot be copied exactly. Check the `@rnmapbox/maps` docs before building.
- **Default:** when the swipe settles on a new card, move the camera to that station with an eased animation. Put the duration in a constant.
- **Optional:** send throttled camera updates while the user drags, behind a constant that is off by default. Turn it on only if it looks smooth on a mid-range Android phone.
- Write this as a hook, for example `useStationMapPan(progress, stations)`, so either way can be used. It moves the camera through the shared `useMapCamera` controller from Part 2.
- Pin growth runs on the UI thread, because the pins are React Native views.

### Station list

- The list holds the opened station and its nearby stations, in order of distance.
- Get it from a data function such as `getNearbyStations(stationId)`. Do not hard-code it.
- The opened station is first in view. Do not loop. Swiping stops at the first and last station.

### Swiping

- The user drags left or right, and the cards slide with the finger. The next card snaps to center on release.
- The cards on both sides peek in and are scaled to 0.94.
- Share the `progress` value between the carousel and the pins.
- Entering the carousel uses the slide-up from `STATION_PLAN.md` once. Swiping between cards does not replay it.

### Pins

- Pins grow up to 1.4x as `progress` nears them, and shrink back as it moves away.
- Tapping a pin of another station calls `scrollTo({ index })`.
- Tapping the pin of the active station still closes the card, as in `STATION_PLAN.md`.

### Per card

- Each card keeps its own state. The `ChargersDropdownContent` starts open on every card.
- Swiping to another station clears the selected charger point. A selection belongs to one station.
- START CHARGING, the Direction button, and the `DirectionConfirmation` sheet always use the active station.
- The close button and tapping the map close the whole carousel with the exit animation. The camera then goes back to the user (see Closing the carousel).
- If a swipe starts while the `DirectionConfirmation` sheet is open, the sheet takes the touch and the carousel does not move.

### Closing the carousel

- All three ways to close (the X button, tapping the map, and tapping the open station's pin) move the camera back to the user, as if `myLocationBtn` was pressed. Use the shared `useMapCamera` controller, `LOCATION_ZOOM`, and an eased animation.
- Start the camera move together with the exit slide-down. Keep the duration in a constant, for example `CAMERA_RETURN_DURATION`.
- **Where to:** the user's position, if the location permission is already granted. Do not ask for permission on close.
- **If the position is not available** (permission not allowed, or no position yet): return to the camera view from before the first card opened. Save the center and zoom when the carousel opens. Do not update them while swiping.
- Add a quiet way to read the position without a prompt, for example a `locate({ ask: false })` option in `useUserLocation`, or `getLastKnownPositionAsync` after checking the permission. Do not change how the button behaves. Never log or store the coordinates.
- Switching from one station to another is not a close, so the camera does not return to the user then.
- If the user opens another card while the camera is returning, cancel the return move.

### Gesture conflict with the gallery

- The photo gallery inside each card also swipes sideways. A swipe that starts on the gallery belongs to the gallery. A swipe that starts anywhere else on the card moves between stations.
- Vertical scrolling inside the card must keep working.
- The card also has a vertical drag (collapse, open, and swipe down to close) from `STATION_CARD_DRAG_PLAN.md`. Follow the gesture table and the one-axis-per-touch rule in its Part 3, so a horizontal swipe changes the station, a vertical drag never does, and a diagonal drag does only one of them.

### Performance and loading

- Render only the active card and its two neighbors.
- Run the gallery auto-slide only on the active card. Stop it on the others.
- Fetch the neighbors' data before they come into view. If it is not ready, show the loading skeleton from `STATION_PLAN.md` on that card.
- Do not run pin animations in JS on every frame.

## Assumed Details (Change If Needed)

- The app runs on Android and iOS only. The Mapbox library is not made for web, so show a simple fallback there if the app also runs on web.
- Users can pan and zoom the map. Rotation and pitch are off.
- The first camera view fits all stations. It does not jump to the user until they press the location button.
- `PLAN/MY_LOCATION_PLAN.md` is the path of the connected plan. It is a guess from "the PLAN folder", so correct it if the file is somewhere else.
- The blue dot appears only after the user allows location.
- On close, the camera goes to the user's position, or to the view from before the card opened when the position is not available.
- The list does not loop.
- The gallery wins swipes that start on it.
- The 72 and 0.94 values are starting points, tuned to your design.
- Hook and file names above are suggestions.

## Verification Checklist

- [ ] Both packages are installed with compatible versions, and `npx expo-doctor`, the type check, and the lint show no new errors.
- [ ] The token value appears nowhere in code, logs, or git, and `token.env` is ignored by git.
- [ ] The map loads on a development build on Android and iOS, with the custom style.
- [ ] The map shows only the base map with place and street names. No amenities or other pins appear.
- [ ] `stationIndicatorBtn` is the only pin, and it is clearly the most noticeable thing on the map.
- [ ] The Mapbox logo and attribution are still visible.
- [ ] Tapping a pin opens its card, tapping the open pin closes it, and tapping the map closes it.
- [ ] Cards slide left to right and right to left with the finger, and snap to center.
- [ ] Both neighbors peek in at 0.94 scale.
- [ ] The map moves to the station of the active card after each swipe.
- [ ] Pins grow up to 1.4x near the active station. Tapping another pin scrolls to it.
- [ ] The charger selection clears when swiping to another station.
- [ ] Closing with the X button, tapping the map, or tapping the open pin moves the camera back to the user, with no permission prompt.
- [ ] With location not allowed, closing returns the camera to the view from before the card opened.
- [ ] Switching stations does not move the camera back to the user, and opening a card during the return cancels it.
- [ ] A swipe on the gallery moves the gallery, and a swipe elsewhere moves the station.
- [ ] Only the active card runs the gallery auto-slide.
- [ ] Every item in the `MY_LOCATION_PLAN.md` checklist passes, except the `TODO(MAPBOX)` comment item, which now means the comment is gone.
- [ ] The pulse was built before the map, and the location flow after it.
- [ ] Pressing the location button moves the Mapbox camera to the user with an eased animation, through the shared camera controller.
- [ ] The blue dot shows only after location is allowed, and the station pins are still more noticeable.
- [ ] No file exceeds 150 lines.
