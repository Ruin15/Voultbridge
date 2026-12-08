# STATION_CAROUSEL_PLAN.md

Separate plan for swiping between nearby stations. It is the phase after `STATION_PLAN.md`. Do not start it until every phase in `STATION_PLAN.md` is finished and verified.

The map is now `react-native-maps`, not Mapbox. The map, the location flow, the user indicator, and the location button are planned in `PLAN/REACT_NATIVE_MAPS_PLAN.md` (Stage 5). This plan covers the dependency install and the swiping (Stage 6).

## Goal

Put `StationCard`s in a swipeable row. As the user swipes, the map moves from one station to the next. The motion slides left to right and right to left as the user drags. When the card closes, the map goes back to the user.

**Reference (example only):** [Map Explorer](https://rn-carousel.dev/Examples/scenes/map-explorer). Copy its idea, not its code or names.

## Ground Rules

- Follow `AGENTS.md` and do not edit it. If it conflicts with the Figma design, `AGENTS.md` wins.
- Keep every code file at 150 lines or fewer, readable and clean (the soft limit in `AGENTS.md` is 150 to 200).
- Keep the code backend-ready. Do not hard-code station data or coordinates in components. The temporary sample stations live in their own folder (see `REACT_NATIVE_MAPS_PLAN.md` Step B).
- Use `lucide-react-native` for icons, and `useResponsiveUnit()` for sizes. It returns a JS function, not a worklet.
- Reuse the shared station code from `STATION_PLAN.md` Phase 1. Do not duplicate it.
- Do not change the behavior built in `STATION_PLAN.md`, except where this plan says so.
- The map is `react-native-maps`. Do not use Mapbox.
- Follow the Order of Work below. Verify each step before starting the next.

## Related Plans

- `PLAN/REACT_NATIVE_MAPS_PLAN.md`: the map check, the sample stations, the location flow, the user indicator with the pulse, and the `myLocationBtn` function. It replaces the old Mapbox parts of this plan. Where plans differ about the map, it wins.
- `PLAN/MY_LOCATION_PLAN.md`: its Part 2 (the permission and GPS flow) is built in Stage 5, through `REACT_NATIVE_MAPS_PLAN.md`.
- `PLAN/STATION_CARD_DRAG_PLAN.md`: the vertical drag of the card, built after this plan (Stage 7). Part 4 below already follows its gesture rules.

## Order of Work

1. Finish `STATION_PLAN.md`.
2. Part 1: install the carousel dependency. (Done in Stage 2.)
3. The pulse on the button (old MY_LOCATION Part 1). (Done in Stage 3. Stage 5 moves it to the user indicator.)
4. Part 2 and Part 3: replaced. They are done by `REACT_NATIVE_MAPS_PLAN.md` (Stage 5).
5. Part 4: swipe between nearby stations (Stage 6).

## Part 1: Install Dependencies

The agent has permission to install the right version of each package below for this project. This is the planned exception to the no-new-dependency rule in `STATION_PLAN.md`. The gallery carousel in `STATION_PLAN.md` stays custom and is not changed.

**react-native-reanimated-carousel**

- The latest version found was 5.2.2. Check the current version when installing.
- Version 5 needs `react-native-reanimated` 4.1 or newer, `react-native-worklets` 0.5 or newer, and `react-native-gesture-handler` 2.9 or newer but below 4. Your versions (Reanimated 4.7.1, Worklets 0.13.0, Gesture Handler ~3.3.0) fit on paper. Confirm by reading the installed package's `peerDependencies`.
- Version 5 changed its API. It uses `itemSize` and `style` in place of `width` and `height`, `contentContainerStyle` in place of `containerStyle`, and `scheduleOnRN` in place of `runOnJS`. Read the [v5 migration guide](https://rn-carousel.dev/migration-v5) and write code for v5.
- Install with `npx expo install react-native-reanimated-carousel`. If that does not choose a version, use `npm install react-native-reanimated-carousel@^5`.
- It is JavaScript only, so it works in Expo Go.

**Other packages**

- `react-native-maps` is installed by the user. Do not change it.
- `expo-location` is installed in Stage 5.
- Do not install `@rnmapbox/maps`. If it is still in the project, `REACT_NATIVE_MAPS_PLAN.md` Step A removes it.

**Rules for installing**

- Do not change the versions of existing dependencies. Do not use `--force`, `--legacy-peer-deps`, or `npm audit fix`.
- If a package is not compatible, stop and report. Do not silently switch to another library.
- After installing, run `npx expo-doctor`, the type check, and the lint. Report any new errors.

## Part 2: Map (Replaced)

The user replaced the Mapbox map with `react-native-maps`. Do not build a Mapbox map. The map check, the clean look, and the station pins are in `REACT_NATIVE_MAPS_PLAN.md` Step A and Step C.

## Part 3: My Location (Replaced)

The location flow, the user indicator, the pulse, and the `myLocationBtn` camera function are in `REACT_NATIVE_MAPS_PLAN.md` Step C and Step D. Do not use `LocationPuck` or a `TODO(MAPBOX)` comment.

## Part 4: Swipe Between Nearby Stations

### How the Reference Works

The example uses the `Carousel` component from `react-native-reanimated-carousel` with Reanimated. The reference page names these parts. Some names differ from the notes you gave.

| Part | In the reference | Use in this plan |
| --- | --- | --- |
| Card width | `itemSize` = screen width minus 72, so both neighbors peek in | Card width = screen width minus 72. Keep the 72 as a constant |
| Neighbor scale | `itemAnimation` scales neighbors to 0.94 | Same. Keep 0.94 as a constant |
| Map pan | A `progress` shared value pans the map on the UI thread, from the current place toward the next | The camera moves when the swipe settles (see Map movement) |
| Pin growth | Scale = `1 + 0.4 * max(0, 1 - d)`, where `d` is the distance from `progress` to the pin, up to 1.4x | The active pin is shown larger (see Pins) |
| Pin tap | Calls `scrollTo({ index })` | Same, but see Pins |

### Map movement

- The `react-native-maps` camera is moved by commands, so a shared value cannot pan it on the UI thread. The reference's smooth pan cannot be copied exactly.
- When the swipe settles on a new card, move the camera to that station with `animateCamera`, passing only the `center`, so the zoom does not change. Use the shared camera controller from `REACT_NATIVE_MAPS_PLAN.md` Step D, for example `useMapCamera`. Do not create a second way to move the camera.
- Do not move the camera while the user is dragging.
- The docs say the `duration` option of `animateCamera` is not supported on iOS, so the speed on iOS is chosen by the system. Keep the Android duration in a constant, for example `STATION_CAMERA_DURATION`.
- Write this as a hook, for example `useStationMapPan(stations)`.

### Station list

- The list holds the opened station and its nearby stations, in order of distance.
- Get it from a data function such as `getNearbyStations(stationId)`. It uses the same connection point as the sample stations (`REACT_NATIVE_MAPS_PLAN.md` Step B), so the sample stations feed the carousel while the switch is on.
- The opened station is first in view. Do not loop. Swiping stops at the first and last station.

### Swiping

- The user drags left or right, and the cards slide with the finger. The next card snaps to center on release.
- The cards on both sides peek in and are scaled to 0.94.
- Entering the carousel uses the slide-up from `STATION_PLAN.md` once. Swiping between cards does not replay it.

### Pins

- Each pin is `stationIndicatorBtn` inside a `Marker`.
- The pin of the active card is shown larger, in two sizes only (normal and active). A map marker is drawn as a picture, so it cannot grow smoothly on every frame like the reference. Turn `tracksViewChanges` on only while the size changes, then off again.
- Tapping a pin of another station calls `scrollTo({ index })`.
- Tapping the pin of the active station still closes the card, as in `STATION_PLAN.md`. A pin press must not also fire a map press, so follow the pin and map press rules in `REACT_NATIVE_MAPS_PLAN.md` Step C.

### Per card

- Each card keeps its own state. The `ChargersDropdownContent` starts open on every card.
- Swiping to another station clears the selected charger point. A selection belongs to one station.
- START CHARGING, the Direction button, and the `DirectionConfirmation` sheet always use the active station.
- The close button and tapping the map close the whole carousel with the exit animation. The camera then goes back to the user (see Closing the carousel).
- If a swipe starts while the `DirectionConfirmation` sheet is open, the sheet takes the touch and the carousel does not move.

### Closing the carousel

- All three ways to close (the X button, tapping the map, and tapping the open station's pin) send the camera back to the user, like pressing `myLocationBtn`. Use the same shared camera controller and the same center-only `animateCamera` with the travel duration from `REACT_NATIVE_MAPS_PLAN.md` Step D. The zoom does not change.
- Start the camera move together with the exit slide-down.
- **Where to:** the user's position. Use the in-memory position from `useUserLocation`. Do not ask for permission on close.
- **If there is no position** (permission not allowed, or no fix yet): restore the camera view from before the first card opened. Read it with `getCamera()` when the carousel opens, and do not update it while swiping.
- Switching from one station to another is not a close, so the camera does not return to the user then.
- If the user opens another card while the camera is returning, cancel the return move.
- Never log or store the coordinates.

### Gesture conflict with the gallery

- The photo gallery inside each card also swipes sideways. A swipe that starts on the gallery belongs to the gallery. A swipe that starts anywhere else on the card moves between stations.
- Vertical scrolling inside the card must keep working.
- The card also gets a vertical drag (collapse, open, and swipe down to close) from `STATION_CARD_DRAG_PLAN.md` in Stage 7. Follow the gesture table and the one-axis-per-touch rule in its Part 3, so a horizontal swipe changes the station, a vertical drag never does, and a diagonal drag does only one of them.
- The cards sit over the map. Touches on a card must not reach the map, and touches outside the cards must still reach it.

### Performance and loading

- Render only the active card and its two neighbors.
- Run the gallery auto-slide only on the active card. Stop it on the others.
- Fetch the neighbors' data before they come into view. If it is not ready, show the loading skeleton from `STATION_PLAN.md` on that card.
- Do not run pin animations in JS on every frame.
- Keep `tracksViewChanges` off on every pin that is not changing.

## Assumed Details (Change If Needed)

- The app runs on Android and iOS.
- The camera keeps its zoom when it moves to a station.
- The list does not loop.
- The gallery wins swipes that start on it.
- The 72 and 0.94 values are starting points, tuned to your design.
- Hook and file names above are suggestions.

## Verification Checklist

- [ ] The carousel package is installed with a compatible version, and `npx expo-doctor`, the type check, and the lint show no new errors.
- [ ] No Mapbox package, code, or `TODO(MAPBOX)` is left in the project.
- [ ] Tapping a pin opens its card, tapping the open pin closes it, and tapping the map closes it. One tap never fires both a pin press and a map press.
- [ ] Cards slide left to right and right to left with the finger, and snap to center.
- [ ] Both neighbors peek in at 0.94 scale.
- [ ] The camera moves to the station of the active card after each swipe, and the zoom does not change.
- [ ] The active pin is larger, and the others are normal. Tapping another pin scrolls to it.
- [ ] The charger selection clears when swiping to another station.
- [ ] Closing with the X button, tapping the map, or tapping the open pin sends the camera back to the user, with no permission prompt and no zoom change.
- [ ] With location not allowed, closing returns the camera to the view from before the card opened.
- [ ] Switching stations does not send the camera back to the user, and opening a card during the return cancels it.
- [ ] A swipe on the gallery moves the gallery, and a swipe elsewhere moves the station.
- [ ] Only the active card runs the gallery auto-slide.
- [ ] The sample stations feed the carousel while the switch is on.
- [ ] No coordinates are logged or saved.
- [ ] No file exceeds 200 lines, and new files aim for 150 or fewer.
