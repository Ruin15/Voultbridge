---
name: station-carousel
description: Use when changing, fixing, or reviewing the VoltBridge station card carousel (the row of collapsed StationCards on the map) or the accuracy of its map pins and camera. Keeps the layout, loop, motion, and pin rules from drifting.
---

# station-carousel

Short version of `STATION_CAROUSEL_DOCS.md`. If they differ, the docs file wins. Tell the user about the difference.

## Before you start

1. Read `AGENTS.md`. It wins over everything.
2. Read `STATION_CAROUSEL_DOCS.md` (Sections 3, 5, 6, 7, 8, 11).
3. Read the installed docs or source of `react-native-reanimated-carousel` v5, `react-native-maps`, Reanimated, Worklets, and Gesture Handler before using an API. Do not answer from memory. Do not invent names. If unsure, say "I am not sure" and ask.
4. The user tests only with Expo Go on a real phone. No emulator, no simulator, no dev build.

## Design rules (do not break)

- **Row:** one horizontal row. Cards never stack.
- **Selected card:** centered, collapsed. Neighbors overflow and the screen corners cut them.
- **Outer container:** full screen width, transparent, `pointerEvents="box-none"`, height hugs the selected card (measured, no fixed max height).
- **Card width:** `screen - 2 * unit(PEEK + GAP)`. `PEEK` is 24, `GAP` is `STATION_CAROUSEL_CARD_GAP` (8), so the width is the screen minus 64. The same in collapsed and expanded mode.
- **Slot spacing (`itemSize`):** `cardWidth * (1 + NEIGHBOR_SCALE) / 2 + GAP`.
- **Neighbors:** scale `STATION_CAROUSEL_NEIGHBOR_SCALE` (0.94), same bottom edge as the selected card, visible only when the selected card is collapsed (fade in and out).
- **Loop:** endless, only with 3 or more stations. 2 stations: no loop. 1 station: no swipe.
- **Row:** decided once when the carousel opens, then frozen. West to east by side and distance from the user. Fully occupied, maintenance, and offline stations are left out (a left-out station opened by its pin opens alone). Changing the selected station or a location update never rebuilds it.
- **Direction:** normal carousel (drag right to left shows the right card).
- **Swipe is on only when the card is collapsed.** Off when expanded, closing, snapping, or the direction sheet is open. One axis per touch.
- **No** slide-up replay on a swipe. **No** auto advance.

## Pin and camera rules

- One `selectedStationId`. It changes only when a swipe settles, never while dragging.
- Card `active`, the grown pin, and the camera target all come from it. A card is active when `item.id === selectedStationId`, never by index. Do not read a `ref` in render to decide what to show.
- One handler for a settled swipe: set the id, clear the charger point, move the camera, update the pin sizes.
- Exactly one pin is grown (two sizes only). With no selected station, none is grown.
- "Zoomed out" is measured from the zoom only (visible span compared with the span of all stations plus padding), never from the map center.
- `tracksViewChanges` on only for the pins that change size, for a short time. Check the loop wrap (last to first).
- Camera: center only, no zoom change, existing camera controller and duration constant. The latest swipe wins. Never move it while dragging.
- Compare stations by `id`, never by a raw index (the index can wrap).
- Never log or save coordinates.

## Worklet rules (a crash came from these)

- Every UI-thread function, and every helper it calls, has the `'worklet'` directive.
- **No default parameter value that uses an imported or outer variable.** Make the parameter optional and read the constant inside the body.
- No JS-only calls from a worklet (`unit(...)`, state setters, camera, carousel ref). Use `scheduleOnRN` from `react-native-worklets`.
- No inline arrow functions inside worklets. Use `.get()` and `.set()` on shared values.

## Repo rules

- Reuse existing hooks, types, constants, and helpers. Do not recreate components. New numbers go in the existing constants file.
- Change only the carousel, its station list, the selected-station state, and the pin size and camera glue. Do not change the card inside, drag, gallery, tickets, buttons, header, navbar, or any `.md` file.
- No new dependency. No change to `app.json` or the Babel config. No `console.log`. Files stay at 200 lines or fewer (aim for 150).
- Run `timeout 180 npx tsc -p tsconfig.check.json` and `npx expo lint` before and after. The counts must not rise.
- Work one task at a time. After every task, give a short report and stop. Wait for the user to type "Proceed". Never run `git commit`, `git push`, `git stash`, or `git reset`.

## Review checklist

- [ ] One row, selected card centered, neighbors cut by the screen corners
- [ ] The outer container does not block map touches, and its height follows the selected card
- [ ] Endless loop (3 or more stations)
- [ ] The grown pin always matches the selected card, also after the loop wraps
- [ ] The camera travels to the selected pin, zoom unchanged, latest swipe wins
- [ ] The pin stays grown after the camera arrives
- [ ] The row stays the same until the carousel closes
- [ ] No slide-up replay on a swipe, no auto advance
- [ ] Swipe off when expanded
- [ ] TypeScript and lint counts did not rise
