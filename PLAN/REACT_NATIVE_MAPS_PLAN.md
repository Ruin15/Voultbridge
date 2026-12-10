# REACT_NATIVE_MAPS_PLAN.md

Plan for Stage 5, after the map changed from Mapbox to `react-native-maps`. It also lists what changes in Stage 6 and what comes next.

## Why this plan exists

Stage 4 (the Mapbox map) was stopped, because `@rnmapbox/maps` does not run in Expo Go. I undid the Stage 4 changes and replaced the map with `react-native-maps` myself. This plan adapts Stage 5 and Stage 6 to the new map, so no older plan conflicts with it.

It also adds three things:

1. Temporary sample station pins near the user, so I can see Stage 5 and Stage 6 working.
2. The pulse animation moves from `myLocationBtn` to the user location indicator on the map.
3. The `myLocationBtn` function: tapping it makes the camera travel back to the user.

## What changed from the Mapbox plans

| Mapbox plan | Now, with `react-native-maps` |
| --- | --- |
| `@rnmapbox/maps`, the `MAPBOX` token in `token.env`, a Mapbox Studio style, `MAP_STYLE_URL` | Not used. Do not touch `token.env`. Do not print it. |
| `Camera` and `setCamera` | The `MapView` ref and `animateCamera` |
| `MarkerView` | `Marker` |
| `LocationPuck` (blue dot) | A custom `UserLocationMarker`, with the pulse |
| Pulse on `myLocationBtn` (MY_LOCATION Part 1) | Pulse on the user location indicator. Remove it from the button. |
| `TODO(MAPBOX)` comment | A real call to the camera. No TODO. |
| Development build needed | Expo Go works for `react-native-maps` and `expo-location` |

**Precedence:** if any other plan still mentions Mapbox, `LocationPuck`, `MarkerView`, `TODO(MAPBOX)`, or a pulse on the button, this plan wins. Follow it and tell me which line you found. For example, the line in `STATION_PLAN.md` that says the map is still a static image is out of date, because that plan is already built.

## Ground Rules

- Follow `AGENTS.md`. Do not edit it. It wins over this plan.
- Read the docs for the installed Expo SDK (`https://docs.expo.dev/versions/v58.0.0/`) and the `react-native-maps` docs before using their APIs. Do not use remembered props. If you are not sure a prop exists, say "I am not sure."
- Keep every file to 150 lines or fewer (the soft limit in `AGENTS.md` is 150 to 200). Use `.get()` and `.set()` on shared values. No `console.log`. Use constants for numbers and colors.
- Use `lucide-react-native` for icons, and `useResponsiveUnit()` for sizes. It returns a JS function, not a worklet.
- **Coordinates:** keep them in memory only. Never print, log, save, or send them anywhere.
- **Dependencies:** `react-native-maps` is already installed by me. Do not reinstall or change it. Install `expo-location` with `npx expo install expo-location`. Do not install `@rnmapbox/maps`.
- **`app.json`:** you may edit it for what this plan needs, such as the `expo-location` plugin and the permission text. Do not add a Google Maps API key. Expo Go needs none.
- Do not change the behavior built in `STATION_PLAN.md`, except where this plan says so.

## Order of Work and Stopping

1. **Stage 5:** do Step A, B, C, and D in order. Check each before the next. Then run the checks, give the stage report, and stop. Wait for **Proceed**.
2. **Stage 6:** `STATION_CAROUSEL_PLAN.md` Part 4, which is adapted to this map. Then stop. Wait for **Proceed**.
3. **Stage 7:** after I have tested everything and say **Proceed**, implement `PLAN/STATION_CARD_DRAG_PLAN.md`.

Continue in the same session. Do not commit anything. I will review and commit.

## Step A: Check the Map and Clean Up

### Read the current map

Read the code before you change anything. Report these:

- Which component renders the `MapView`, and which provider it uses.
- How the station pins are drawn, and how a pin press and a map press are connected.
- Where the `MapView` ref lives, and which components need it (the location button, the cards, and the carousel).

### Remove Mapbox leftovers

Remove only what the undone Mapbox work added. If you are not sure whether something is a leftover, ask me.

- Search for `@rnmapbox/maps` in `package.json` and the lock file, a Mapbox plugin in `app.json`, and the words `Mapbox`, `MAPBOX`, `MAP_STYLE_URL`, `setAccessToken`, and `TODO(MAPBOX)` in the code.
- If `@rnmapbox/maps` is still installed or in `app.json`, remove it with the package manager. List it in the report.
- Do not delete `token.env`, do not print it, and keep it ignored by git.

### Keep the map clean

The map should show only the base map and its name labels, so `stationIndicatorBtn` is the most noticeable thing. Remove everything else that you can:

- **Android (Google Maps):** use `customMapStyle` to hide points of interest and transit, and keep place and road names. Keep the style in a constants file. Start with the hide rules for `poi` and `transit`, and check them against the Google Maps styling docs.
- **iOS (Apple Maps):** the docs list `showsPointsOfInterests` for Apple Maps only. Set it to `false`. Apple Maps cannot be restyled like Google Maps, so some icons may stay. Do not force Google as the iOS provider, because it needs an API key and a build.
- Hide the map's own extra controls: the compass, the toolbar, and the built-in my-location button. Turn off rotation and pitch. Check each prop name in the docs.
- Set `showsUserLocation` to `false`. Step C draws the user dot itself, so there is only one dot.
- Report what the map still shows that is not a name label, on each platform.

## Step B: Sample Stations (Temporary)

These are fake stations placed near the user, only so I can see Stage 5 and Stage 6 working. I will delete them. Make them easy to delete.

### Folder

- Put everything in one folder, for example `src/dev/sampleStations/`. Follow the `AGENTS.md` layout inside it (`constants/`, `helpers/`, `hooks/`, `types/`).
- Put this comment at the top of every file in it: `// TEMPORARY SAMPLE DATA: delete this folder when real station data exists.`
- Nothing outside the folder imports from it, except the one connection point below.

### What it holds

- A constants file with 6 to 8 sample stations. Each has a name, an offset from the user (for example, meters north and east, within about 2 km), and the fields of the real station type. Read the existing station types first. Do not change them.
- Use made-up placeholder values only. Start every name with `Sample`. Do not copy real VoltBridge stations, prices, or payment details.
- Mix the data so I can test the rules: some stations with all slots free, some with a few free, some with none, one offline, one under maintenance. Mix the number of charger points, and the number of gallery images (none, one, and several).
- For gallery images, use images that already exist in the project. If there are none, leave them empty so the placeholder from `STATION_PLAN.md` shows, and say so in the report.
- A helper, for example `buildSampleStations(userCoords)`, that returns the stations with real coordinates: the user position plus each offset.
- Build them once, from the first position fix, and keep them in memory. The pins must not move when the user walks.
- Counts, tones, and distances still come from the normal helpers.

### The one connection point

- Find the function or hook that gives stations to the map and the cards (for example, the data hook, and `getNearbyStations` for Stage 6).
- Add one switch, `USE_SAMPLE_STATIONS`, in the folder's constants. When it is `true` and the user position is known, that function returns the sample stations. Otherwise it works as before.
- If the position is not known (permission refused, or no fix yet), show no sample pins. Do not use a fixed fallback city.
- In the report, give a **delete guide**: the folder, and every line outside it that must be removed.

## Step C: Location Permission, User Indicator, and Pulse

Install `expo-location` and build the location flow from `PLAN/MY_LOCATION_PLAN.md` Part 2, with the changes below. That plan has the install steps, the permission text, and the hook.

### Permission

- Ask for the foreground permission **when the map screen first opens**, once. Do not ask again on every open.
- If it is refused, show no user dot and no sample pins. Tapping `myLocationBtn` then follows `MY_LOCATION_PLAN.md`: open the phone's settings if the permission cannot be asked again.
- Foreground only. No background location.

### Position

- Extend `useUserLocation`: after permission is allowed, watch the position (`watchPositionAsync`, balanced accuracy) while the map screen is focused and the app is active. Stop on blur, on background, and on unmount.
- Put the time and distance steps in constants (for example, update after about 10 m).
- Expose the latest `coords` from the hook. Keep them in memory only.
- On the **first** position fix, put the camera on the user once, without a travel animation, and build the sample stations. After that, the camera moves only on my actions.

### User indicator

- Build a `UserLocationMarker` with a `Marker` at the user's coordinates: a solid dot with a white ring, and the pulse behind it. Use the brand color from the theme tokens. Do not hard-code a hex value. Check Figma for its look and size.
- Set the marker's anchor so the dot sits exactly on the coordinate on both platforms (the docs give `anchor` for Google Maps and `centerOffset` for Apple Maps).
- Station pins must draw above the user dot. Check the marker ordering options in the docs.
- The user marker must not open or close anything when pressed.
- Hide it when there is no position.

### Pulse

Move the pulse from the button to the user indicator. Keep its motion from `MY_LOCATION_PLAN.md` Part 1: one soft circle that grows and fades, loops, rests between pulses, pauses off-screen and in the background, and shows one still ring when "reduce motion" is on.

- Move the pulse files (the component, the hook, and the constants) from `myLocationBtn/` into the `UserLocationMarker` folder. Do not copy them.
- **Remove the pulse from `myLocationBtn` completely**: no pulse component, no pulse hook, no pulse constants, and no leftover wrapper or clipping. The button must look and sit exactly as it did before the pulse was added, and its size, position, border, and `bottomOffset` rule stay the same.
- **Performance warning:** a custom view inside a map marker is drawn as a picture. To animate it, the marker must keep `tracksViewChanges` on, and the docs say that change tracking can hurt performance. So:
  - Keep the marker view small, and use only one animated marker.
  - Test it on a mid-range Android phone.
  - If it flickers or drops frames, use the fallback: one still, soft ring with no loop, as for "reduce motion", and tell me in the report. Do not animate with `setState` or JS timers.

### Station pins

- Draw each station with `src/components/buttons/stationIndicatorBtn/stationIndicatorBtn` inside a `Marker`.
- Set `tracksViewChanges` to `true` until the pin has drawn once (and its image has loaded), then `false`. If a pin changes later, turn it on briefly, or call `redraw`.
- Pin press and map press must not both fire on one tap. The docs say `stopPropagation` on a `Marker` works on iOS only, and that Android does not pass marker presses to the map. Test both platforms.

## Step D: myLocationBtn Function

When the user taps `myLocationBtn`, the camera travels back to the user's current location. It does not zoom in or out.

### Behavior

1. Ignore the tap while a position is being read.
2. If the permission is not allowed, follow `MY_LOCATION_PLAN.md` (ask, or open settings). The camera does not move without a position.
3. Use the latest in-memory position if it is recent (keep the age limit in a constant, for example 10 seconds). Otherwise read a fresh one with `getCurrentPositionAsync`.
4. Move the camera with `animateCamera`, passing **only the `center`**. The docs say an omitted property stays unchanged, so the zoom stays the same.
5. Check on Android and on iOS that the zoom really stays the same. If a platform changes it, read the camera with `getCamera()` first and pass its zoom (Google) or altitude (Apple) back with the new center.

### Traveling animation

- The camera glides from where it is to the user. The farther it is, the longer the trip: use a helper, for example `getCameraTravelDuration(distanceMeters)`, with a minimum and a maximum in constants (start with about 600 ms and 1600 ms).
- The docs say the `duration` option of `animateCamera` is **not supported on iOS**. On iOS the system chooses the speed. Do not fake it with frame-by-frame JS animation. Report how it looks on each platform.
- No zoom-in at the end.

### Wiring

- The button gets an `onLocate(coords)` prop, as in `MY_LOCATION_PLAN.md`. The parent calls one shared camera controller, for example `useMapCamera`, that holds the `MapView` ref.
- The location button, the carousel (Stage 6), and the card close (Stage 6) all move the camera through this one controller. Do not create two ways to move the camera.
- If these parts do not share a parent that can hold the ref, use a context, following the `AGENTS.md` context rules. Read the structure first.
- If a `TODO(MAPBOX)` comment exists, replace it with the real call.
- The button has no pulse. Only its icon changes: normal color when `idle` or `located`, muted when `denied` or `error`. Keep its accessibility label, and update it for `denied` ("Allow location access").
- Do not show a long error on screen. If a message is needed, use the existing toast pattern, one at a time.

## What Changes in Stage 6

`STATION_CAROUSEL_PLAN.md` Part 4 is already updated for this map. In short:

- Swiping moves the camera with `animateCamera` (center only) when a swipe settles on a new card. The camera does not move while dragging.
- The active station's pin is shown larger. The reference's smooth growth up to 1.4x is not possible with map markers, so the pin changes between two sizes.
- Closing the card sends the camera back to the user with the same travel animation as the button. If there is no position, it restores the view from before the card opened.
- The station list comes from the same connection point as Step B, so the sample stations feed the carousel too.

## Assumed Details (Change If Needed)

- The app runs on Android and iOS. `react-native-maps` is not planned for web.
- On first open and permission allowed, the camera goes to the user once. After that, only my actions move it.
- The user indicator has no accuracy circle and no heading cone.
- The marker jumps to each new position. It does not glide between updates.
- Sample stations are within about 2 km of the first position fix.
- The tap on `myLocationBtn` never changes the zoom.
- Names of files, hooks, and constants are suggestions.

## Verification Checklist

- [ ] `timeout 180 npx tsc -p tsconfig.check.json` and `npx expo lint` do not rise above the baseline.
- [ ] No file exceeds 200 lines, and new files aim for 150 or fewer.
- [ ] No Mapbox package, plugin, token code, or `TODO(MAPBOX)` is left. `token.env` is untouched and ignored by git.
- [ ] The map shows base map names only, with no extra amenity pins. I have the list of what still shows on each platform.
- [ ] The location permission is asked once, when the map first opens.
- [ ] With permission allowed, the user dot shows at my position, and sample pins appear around it.
- [ ] With permission refused, there is no dot and no sample pins, and nothing crashes.
- [ ] The pulse is on the user dot, and not on `myLocationBtn`. The button's size, position, and border are as before.
- [ ] The pulse pauses when the screen loses focus or the app goes to the background. With "reduce motion" on, it is a still ring.
- [ ] I have the result of the Android performance test of the pulse, and the fallback is used if it failed.
- [ ] Tapping the station pins works. One tap does not trigger both a pin press and a map press, on iOS and Android.
- [ ] Tapping `myLocationBtn` makes the camera travel to my position, and the zoom does not change, on both platforms.
- [ ] A far travel takes longer than a near one on Android.
- [ ] No coordinates appear in any log, and none are saved.
- [ ] I have the delete guide for the sample stations folder.
- [ ] Everything in the `MY_LOCATION_PLAN.md` Part 2 checklist passes, except items this plan replaces.
