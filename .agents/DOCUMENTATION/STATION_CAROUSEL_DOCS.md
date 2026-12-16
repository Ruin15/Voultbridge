# STATION_CAROUSEL_DOCS.md

This is the reference for the station card carousel and the accuracy of its map pins. It was `STATION_CAROUSEL_PLAN.md`. It is the same file with a new name and new content. Other plan files may still say `STATION_CAROUSEL_PLAN.md`. They mean this file, and this file wins.

Goal: one final fix of the carousel, for **accuracy, design, motion, and positions**.

## 1. How to use this file

- Follow `AGENTS.md`. Do not edit it. It wins over this file.
- For the carousel layout, the loop, the neighbor peek, and the pins, this file wins over `STATION_CAROUSEL_PLAN.md` (old), `STATION_CARD_BEHAVIOR_FIX.md` Sections 1 to 4 and 9, and `REACT_NATIVE_MAPS_PLAN.md`. Where this file is silent, they still apply.
- Do not create or edit any other `.md` file. Do not create a new plan.
- Do not invent anything: no packages, props, functions, hooks, or file names. If you are not sure it exists, search the code. If it is still not clear, write "I am not sure" and ask me.
- Before using an API of `react-native-reanimated-carousel` (v5), `react-native-maps`, Reanimated, Worklets, or Gesture Handler, read the docs or the source of the **installed version** in `node_modules`. Do not answer from memory.
- I test only with **Expo Go on a real Oppo phone**. I have no Android simulator. Do not suggest an emulator, a simulator, or a dev build. You cannot run a device, so give me a manual checklist for what you could not verify.
- **Stop after every task** (Section 13). Give a short report and wait for my "Proceed". I review and commit after each one. Do not run `git commit`, `git push`, `git stash`, or `git reset`, and do not create branches.

## 2. The "/" skill

The design rules for this carousel are also kept in a skill: `.agents/skills/station-carousel` (file `.agents/skills/station-carousel/SKILL.md`).

- Put the folder in `.github/skills/`, `.claude/skills/`, or `.agents/skills/` (all three are turned on in my VS Code settings).
- Before any carousel or pin work, load it by typing `/station-carousel`. If the slash command is not found, open `station-carousel/SKILL.md` and read it.
- The skill holds the short version of this file: the layout numbers, the rules that must not break, the worklet rules, and the checklist. This file is the long version. If they differ, this file wins, and you tell me about the difference.
- Do not edit the skill unless I ask. If a task changes a number or a rule, tell me, and I will update the skill.

## 3. Scope

**In scope (only these):**
- `StationCarousel` (layout, loop, snap, motion)
- the code that builds the list of stations for the carousel (`getNearbyStations` and the carousel helpers)
- the active-station state that the carousel, the pins, and the camera share
- the pin size and the camera move after a swipe (`TerrainMap.native.tsx` pin sizing only, `useStationPinTracking`, `useMapCamera`)
- the glue in `index.tsx` that passes the selected station to these

**Out of scope (do not change):** the inside of `StationCard`, the card drag and collapse, the gallery, the charger tickets, START CHARGING, `DirectionConfirmation`, `FilterDropdown`, the navbar, the header, the map controls, `myLocationBtn`, the Station tab padding, and any other `.md` file.

**Reuse, do not recreate.** Use the existing hooks, types, constants, and helpers. The names below were seen in the code and should exist, but check each before use: `getNearbyStations`, `useStationCarouselMotion`, `configureStationCarouselPanGesture`, `STATION_CAROUSEL_CARD_GAP`, `STATION_CAROUSEL_NEIGHBOR_SCALE`, `useMapCamera`, `useStationPinTracking`, `getStationCardLayout`, `useStationCardSelection`. Add a new constant to the existing constants file. Add a new function to the existing helpers file. Create a new file only if no existing file fits, and tell me why first.

## 4. Target output

`(0)` is the selected station. The row is a loop. The cards are collapsed.

```
                      [MapPin of StationCard(0)]  (grown)
| screen edge | StationCard(1) ][ Selected StationCard(0) ][ StationCard(2) | screen edge |
```

After I swipe to the next station (right to left):

```
                      [MapPin of StationCard(2)]  (grown)
| screen edge | StationCard(0) ][ Selected StationCard(2) ][ StationCard(1) | screen edge |
```

- The cards line up in **one horizontal row**. They never stack.
- The selected card is **centered** on the screen. The neighbors overflow, and the screen corners cut them.
- When I swipe, the camera **travels** to the pin of the new selected card, and that pin grows. The old pin goes back to normal.
- The row is **endless**. Swiping on keeps going around, and I come back to the same card after the last station.

## 5. Geometry

- **Outer container:** one invisible container, as wide as the screen. It has no background and uses `pointerEvents="box-none"`, so a touch outside the cards reaches the map. Its **height hugs the selected card** (the measured collapsed height). Do not use a fixed maximum height. It sits at the existing bottom offset (`getStationCardLayout`).
- **Card width:** `screen width - 2 * unit(PEEK + GAP)`.
  - `STATION_CAROUSEL_PEEK = 24` is how much of each neighbor shows at the screen corner.
  - The gap is the existing `STATION_CAROUSEL_CARD_GAP` (8).
  - So the card margin is 32 on each side, and the width is the screen width minus 64.
  - This replaces the 16 margin for the **card**. The 16 inset stays for the navbar, header, and map controls.
  - The card width is the same in collapsed and expanded mode, so it does not jump.
- **Spacing between slots (`itemSize`):** `cardWidth * (1 + NEIGHBOR_SCALE) / 2 + GAP`. This keeps the gap between the selected card and the scaled neighbor equal to `GAP`. Check this formula against the v5 docs for `itemSize`.
- **Neighbors:** scaled to `STATION_CAROUSEL_NEIGHBOR_SCALE` (0.94), and they share the same bottom edge as the selected card.
- **Visibility:** neighbors show only when the selected card is collapsed. They fade in after the card collapses. They fade out when the card expands or closes. This is the behavior from `STATION_CARD_BEHAVIOR_FIX.md` Section 3. Do not change it.
- All sizes come from `useResponsiveUnit()`. `unit` is a JS function. Calculate sizes outside worklets and pass numbers in.
- Keep every number in the existing constants file.

## 6. The loop and the row

- **Endless loop:** use the loop option of `react-native-reanimated-carousel` v5. Read the v5 docs for how `loop` works with `itemSize`, `renderWindowSize`, `snapMode`, and `defaultIndex`. If the docs or the installed source show a problem (blank slots, doubled cards), stop and tell me.
- **Few stations:** loop only when the row has 3 or more stations. With 2 stations, no loop (swipe stops at both ends). With 1 station, no swipe.
- **Which stations:** the same rules as `STATION_CARD_BEHAVIOR_FIX.md` Section 9: left and right of the user, ordered west to east, farthest-left first and farthest-right last. Fully occupied (0 free), maintenance, and **offline** stations are not in the row (use the station status the data already has, and read the existing `getNearbyStations` filter first). The loop wraps from the last station to the first. If I tap the pin of a station that is left out, its card opens alone, and there is nothing to swipe to.
- **Start:** the row starts at the station of the pin I tapped. That station is the selected card.
- **Direction:** a normal carousel. Dragging right to left shows the card on the right. Dragging left to right shows the card on the left.
- **Frozen row:** the order and the members of the row are decided **once, when the carousel opens**. Changing the selected station, or a new location update, must **not** rebuild or reorder the row. The row is rebuilt only the next time the carousel opens. Each card gets its live data by station id.
- **Index to station:** with a loop, the index can wrap. Always get the station from the row by the index the carousel reports, and compare stations by `id`, never by a raw index.

## 7. One source of truth: the selected station

- One value, `selectedStationId`, says which card is selected. The card `active` prop, the grown pin, and the camera target all come from it.
- A card is active when `item.id === selectedStationId`. Do not use the index for this.
- The cards and the pins use the same station records. The row is only a filtered subset of the stations that have pins (checked in task C0.2).
- It changes **only when a swipe settles** (the carousel's snap callback). It does not change while I drag.
- Do not read a `ref` while rendering to decide what to show. A ref change does not re-render, so the value can lag or be wrong. Use state or a shared value that triggers the update. (In `StationCarousel.tsx` as seen on 2026-12-09, `active={index === activeIndexRef.current}`, `animateEntrance={entrancePendingRef.current && ...}`, and `entryStationIdRef` are read during render. Check this and fix it if it is a cause.)
- One function handles a settled swipe: `handleSelectedStationSettled(stationId)`. In it, in this order: set `selectedStationId`, clear the selected charger point, move the camera, and update the pin sizes. Do not spread these over several effects.

## 8. Pins and camera accuracy

- **Active pin:** exactly one pin is grown, the pin of `selectedStationId`. With no selected station, no pin is grown. During a drag, no pin changes.
- **Two sizes only:** normal and active. `tracksViewChanges` is on only for the pins whose size changes (the old and the new one), for a short settle time, and then off. Check that this also works when the loop wraps (last to first).
- **Pins grow only when the map is zoomed out.** The current check in `TerrainMap.native.tsx`, `areAllStationsVisible(region, stations)`, uses the **center** of the map, not only the zoom. When the camera travels to a station, the center moves, some stations leave the screen, the check turns false, and the grown pin shrinks right after the camera arrives. Required: measure **zoom only**.
  - Compare `region.latitudeDelta` and `region.longitudeDelta` with the span of all stations (the bounding box of the station list, plus a padding constant `PIN_GROW_ZOOM_OUT_PADDING`). The map is "zoomed out" when the visible span is at least that size.
  - Work out the station span once (`useMemo`), not on every region change.
  - Put the check in a small pure helper, such as `isMapZoomedOut(region, stationSpan)`, in the existing helpers.
  - A center-only camera move does not change the zoom, so the pin does not flicker.
- **Camera:** after a swipe settles, move the camera to the coordinate of the selected station, **center only, no zoom change**, with the existing camera controller (`useMapCamera`) and the existing `STATION_CAMERA_DURATION`. Do not create a second way to move the camera. Never move the camera while I drag.
- **Fast swipes:** if a second swipe settles while the camera is still traveling, the new one wins. The camera always goes to the latest selected station.
- The pin tap and the map tap behavior (open, switch, close) is out of scope. Do not change it.
- Never log or save coordinates.

## 9. Motion

- The cards slide with my finger and snap to the center when I let go. A flick moves **one** card. Read the v5 docs for `snapMode` (the code uses `"page"`) and check what it does.
- Snap timing and spring settings are constants in the existing constants file.
- No slide-up replay on a swipe. The slide-up plays only when a pin opens the card. The slide-down plays only on exit.
- No automatic advance to the next card.
- Do not run animations on every frame in JS. Use Reanimated on the UI thread.

## 10. Gestures (these rules stay as they are)

- Station swipe works only when the card is **collapsed**. It is off when the card is expanded, closing, snapping, or when the direction sheet is open.
- One axis per touch: a horizontal swipe changes the station, a vertical drag never does, and a diagonal drag does only one of them.
- Do not change the card's vertical drag code. If a carousel change needs it, stop and ask me.

## 11. Worklet rules (a crash came from breaking these)

- Every function that runs on the UI thread, and every helper it calls, needs the `'worklet'` directive.
- **No default parameter values that use an imported or outer variable inside a worklet.** The variable does not exist on the UI thread, and the app crashes with `ReferenceError: Property '...' doesn't exist`. Make the parameter optional and read the constant inside the function body.
- Do not call JS-only functions from a worklet (`unit(...)`, state setters, the map camera, the carousel ref). Use `scheduleOnRN` from `react-native-worklets`.
- Do not use inline arrow functions inside worklets.
- Use `.get()` and `.set()` on shared values.

## 12. Find the causes first

Before changing code, read the files and report the real cause of each problem. These are candidates, not confirmed:

1. **Cards stack.** The `StationCard` or `StationCardShell` may use `position: 'absolute'` or a width taken from the screen, so every card lands in the same place no matter where the carousel puts its slot. Or `itemAnimation`, the carousel `style`, or `contentContainerStyle` may move the neighbors onto the selected card.
2. **Pin and card do not match.**
   - `onActiveStationChange` updates the parent, the parent changes `openedStationId`, and `getNearbyStations` runs again. The row is rebuilt and reordered around the new station, so the indexes jump.
   - A ref is read during render (Section 7).
   - The location updates during the swipe and changes `referenceCoordinate`.
   - The "zoomed out" check depends on the map center (Section 8).
3. **No loop.** `loop={false}` is set in the code.
4. Anything else you find. Say how sure you are.

## 13. Stages and tasks

Do one task at a time. After **every task**, stop, give the short report (Section 16), and wait for my "Proceed".

**Stage C0: find the causes (no code changes)**
- C0.1 Read the files in Section 3 and report the cause of each problem in Section 12, with file and line.

**Stage C1: container and layout**
- C1.1 Fix the stacking cause. Cards line up in one row.
- C1.2 Outer container: full width, transparent, `box-none`, height hugs the selected card.
- C1.3 Card width from `PEEK` and `GAP`, centered, neighbors at 0.94 sharing the bottom edge.

**Stage C2: loop and one source of truth**
- C2.1 Freeze the row when the carousel opens (Section 6), and leave out offline stations as well as fully occupied and maintenance ones.
- C2.2 Turn on the endless loop with the rules for 1, 2, and 3 or more stations.
- C2.3 One `selectedStationId` and `handleSelectedStationSettled`. Remove the render-time ref reads that cause a wrong card or pin.

**Stage C3: pin and camera accuracy**
- C3.1 Zoom-only "zoomed out" check.
- C3.2 Pin sizes follow `selectedStationId` and work across the loop wrap.
- C3.3 Camera travels to the selected station after the swipe settles, and the latest swipe wins.

**Stage C4: motion**
- C4.1 Snap, scale, and fade timing in constants. Confirm there is no slide-up replay on a swipe.

**Stage C5: final check**
- C5.1 Go through the checklist in Section 15. Report each item as verified by code, or not verifiable (needs the phone).

## 14. Checks (after every task)

1. At the start, run and record the baseline:
   - `timeout 180 npx tsc -p tsconfig.check.json`
   - `npx expo lint`
   (Last known: TypeScript exit 2 with 1 existing error in `spinner/index.tsx`. Lint exit 2 from the ignored root `components/` folder.)
2. After each task, run them again. The counts must not rise. Do not hide or silence any error. `npx expo lint` skips the root `components` folder. Do not change that.
3. No `console.log`. No file over 200 lines (aim for 150).
4. No new dependency. No change to `app.json` or the Babel config.

## 15. Verification checklist (test on the phone in Expo Go)

- [ ] The cards are in one row. The selected card is centered. The neighbors show about 24 units at each screen corner, and the corner cuts them.
- [ ] The outer container does not block map touches outside the cards.
- [ ] The container height follows the selected card.
- [ ] Swiping left and right loops without an end. After the last station, the first comes back.
- [ ] With 2 stations there is no loop. With 1 station there is no swipe.
- [ ] After every swipe, the grown pin is the pin of the selected card. Every other pin is normal.
- [ ] The camera travels to the selected pin after the swipe settles. The zoom does not change.
- [ ] The grown pin stays grown after the camera arrives (no shrink when the center moves).
- [ ] Fast repeated swipes end on the right card, the right pin, and the right camera position.
- [ ] A new location update does not reorder or change the row while the carousel is open.
- [ ] The row has no offline, fully occupied, or maintenance station. Each card shows its own station's label, and no card hides another.
- [ ] No slide-up replay on a swipe. No auto advance.
- [ ] Expanding the card hides the neighbors and turns the swipe off. Collapsing shows them and turns it on.
- [ ] Nothing outside the scope in Section 3 changed.
- [ ] TypeScript and lint counts did not rise.

## 16. Report format (after every task)

1. **Task:** which one.
2. **Cause or change:** file and line, in one or two lines.
3. **Checks:** TypeScript and lint counts, baseline and after.
4. **Files changed:** full paths.
5. **Test on the phone:** two or three exact steps for me.
6. **Questions or doubts:** anything you were not sure about.
7. End with: `<Task number> is done. Waiting for your Proceed.`

Then stop. Make no more changes until I answer. Only my message "Proceed" starts the next task. If my message is unclear, ask.

## 17. Assumed details (change if needed)

- Peek 24 and gap 8 give a card width of the screen minus 64. The numbers are tuned on the phone.
- Loop only with 3 or more stations.
- The row is frozen while the carousel is open.
- The pin zoom limit uses the span of all stations plus a padding.

## 18. Noticed, not in scope (do not fix, only mention in the report if relevant)

- `ANDROID_CUSTOM_MAP_STYLE` in `TerrainMap.native.tsx` writes `{ elementType: 'poi', ... }`. Google map styles select places with `featureType`, so this style probably hides nothing. This may be why the other place pins still show on Android. Check the `react-native-maps` and Google style docs before any change, and only change it if I ask.

## History

- Part 1 (install `react-native-reanimated-carousel` v5) is done. Use v5 names: `itemSize`, `style`, `contentContainerStyle`, `scheduleOnRN`.
- The old Parts 2 and 3 (Mapbox map and My Location) were replaced by `REACT_NATIVE_MAPS_PLAN.md` and are done.
- The old Part 4 (swipe between nearby stations) is replaced by this file.
