# STATION_CARD_DRAG_PLAN.md

Separate plan, needed as soon as possible. It fixes the three-way exit of the `StationCard`, adds a drag gesture to open and collapse the card's content, and makes sure all pan gestures on the card work together without mistakes.

## Why this plan exists

After Stage 1B of `STATION_PLAN.md`, two things were reported:

1. When the card content is collapsed, dragging the card up does not open it again. This gesture is not in `STATION_PLAN.md`, so this plan adds it.
2. The three-way exit from section 2.3 of `STATION_PLAN.md` does not work. Tapping the station pin does not close the card, and tapping the map outside the card does not close it. The behavior is in the plan, so the problem is in the code.

Nothing already built is removed or changed by this plan. In particular, section 2.2 of `STATION_PLAN.md` works and stays as it is: the card starts open, the `ChargersDropdownContent` slides open, and the toggle stays.

## How to run it

- Run it as Stage 7: after the map and carousel stages (5 and 6) are tested and committed, and I say **Proceed**.
- Do Part 1 first and verify it. Then do Part 2, then Part 3's checks.
- Follow `AGENTS.md`. Do not edit it. It wins over this plan.
- Keep every file to 150 lines or fewer (the soft limit in `AGENTS.md` is 150 to 200). Use `.get()` and `.set()` on shared values. No `console.log`. Use constants for numbers.
- Read the existing code first, and use its names. Do not invent function, prop, or hook names. The names below are suggestions.
- Do not change `useFilterDropdownDrag` or the other `FilterDropdown` files. `FilterDropdown` and `DirectionConfirmation` must behave exactly as before.

## Part 1: Fix the Three-Way Exit

### Find the cause first

Do not guess. Read the code paths and report what you find before you change anything:

- The pin press handler (`stationIndicatorBtn` and its parent).
- The map press handler.
- The close function and the state for the selected station and charger point.
- The exit animation and what runs when it ends.

Check these likely causes. They are not confirmed:

1. A wrapper around the card covers the map or the pins and swallows the taps. Only the card itself should catch touches, and the area around it should let them through (for example, `pointerEvents="box-none"` on the wrapper).
2. Tapping the open pin sets the selected station again instead of closing it.
3. The map press handler was lost or not connected to the close function when the unfold animation was replaced by the slide animation.
4. The exit animation never reports that it finished, so the card is never unmounted or the selection is never cleared.
5. The X button also needs a check, even though it was not reported.
6. With `react-native-maps`, a pin press and a map press can both fire on one tap on iOS, so the card may open and close in the same tap. The docs say `stopPropagation` on a `Marker` works on iOS only, and that Android does not pass marker presses to the map. Check both platforms.

### Required behavior

- **One close function.** The X button, the map tap, the open-pin tap, and the swipe down (Part 2) all call it. It plays the exit animation, then clears the selected station and charger point, then unmounts the card.
- **Map tap:** tapping the map outside the card closes it. A tap on a pin is not a map tap, so it is not handled twice.
- **Pin tap:** if the pressed station is the open one, close the card. If it is another station, the old card exits and the new card enters, as in section 2.1 of `STATION_PLAN.md`.
- **While closing:** ignore extra close taps. If the user taps another pin during the exit, open that station after the exit ends.
- **Inside the card:** taps and swipes inside the card never close it.
- **Map independent:** the map press comes in through a prop, such as `onMapPress`, and is not tied to one map. The map is `react-native-maps` now (see `REACT_NATIVE_MAPS_PLAN.md`).
- Put the pin decision in a small pure helper, for example `getPinPressAction(openStationId, pressedStationId)` returning `'close'`, `'switch'`, or `'open'`. If the project has a test setup, add a test for it.

**Done when:** all three exits close the card with the same exit animation, on a development build. Report the cause you found.

## Part 2: Drag to Collapse and Open the Content

### States

- **Open** (the default): the card exactly as built in section 2.2 of `STATION_PLAN.md`, with the `ChargersDropdownContent` open. Do not change its size, layout, or slide-open animation.
- **Collapsed:** the `ChargersDropdownContent` is closed. The user gets here with the toggle or by dragging down.
- Keep one source of truth, for example `snap: 'open' | 'collapsed'`, and one progress value, for example `openProgress` from 0 (collapsed) to 1 (open). The toggle, the drag, and the existing slide-open animation all use them. Do not add a second animation.

### What each drag does

The state at the moment the finger touches decides what the whole drag can do. It cannot change mid-drag.

| Card state at touch start | Drag up | Drag down |
| --- | --- | --- |
| Open | Nothing (stays open) | Collapses the content only. It never closes the card, even if the drag is long or fast. |
| Collapsed | Opens the content again | Closes the card, with the same close function and exit animation from Part 1 |

- **Content drags (open to collapsed, collapsed to open):** the finger moves `openProgress`. On release, snap to the other state if the drag passed about one third of the travel, or if the flick was fast in that direction. Otherwise it springs back.
- **Close drag (collapsed, down):** the finger moves the whole card down. On release, close if the drag passed the same threshold or the flick was fast. Otherwise it springs back.
- **No double action:** one touch does one thing. After a drag down collapses the content, the user must lift the finger and swipe down again to close the card.
- **While snapping:** ignore new drags and toggle taps until the snap animation ends, so a quick second swipe cannot close the card by accident. Keep the short guard time in a constant if it needs one.
- Check the Figma design for whether the card has a drag handle. If Figma has no handle, do not add one. If Figma is unclear, ask me.
- Prefer transforms and shared values over animating layout on every frame. Measure sizes once, outside worklets.
- Keep the thresholds, velocity, and spring settings in the constants file. Put the decisions in helpers with the `'worklet'` directive, for example `getDragIntent(snap, direction)` and `getSnapTarget(...)`. If the project has a test setup, add tests for them.

### Related behavior

- Collapsing keeps the selected charger point. Closing the card clears it.
- Switching to another station or closing the card resets the card to open, as in section 2.2.
- The Android back button collapses an open card first, and closes a collapsed card.
- Keep the behavior of START CHARGING and the Direction button from `STATION_PLAN.md` section 2.4. Check where they sit today, and keep them working in both states.
- The loading skeletons from section 2.7 stay as they are.

### Files (suggestions, follow `AGENTS.md` layout)

```
StationCard/hooks/useCardDragMotion.ts
StationCard/helpers/cardDrag.helpers.ts
StationCard/constants/stationCard.constants.ts   // add the new constants here
```

Read `useFilterDropdownDrag` first. Reuse it only if it fits, and only without changing it. If it does not fit, write the card-only hook.

## Part 3: Gesture Accuracy

The card now has several gestures that can start from the same touch: the drag in Part 2, the gallery swipe, the content scroll, and (built in Stage 6) the horizontal swipe to the next nearby station. They must never fight or fire together.

### Who owns each gesture

| Gesture | Direction | Starts on | Owner | Result |
| --- | --- | --- | --- | --- |
| Gallery swipe | Horizontal | The gallery frame | Gallery | Previous or next photo |
| Station swipe (Part 4 of the carousel plan) | Horizontal | Anywhere on the card except the gallery frame | Carousel | Previous or next nearby station |
| Card drag (Part 2) | Vertical | Anywhere on the card, including the gallery frame | Card | Collapse, open, or close |
| Content scroll | Vertical | Inside the scrollable content | Scroll view | Scrolls |
| Tap | None (almost no movement) | Anywhere | The tapped control | Press |

### Rules

- **Lock one axis per touch.** When the finger first moves past a small distance (for example, `AXIS_LOCK_SLOP`, about 8 px, tuned on a device), compare the horizontal and vertical movement. Lock to the larger one until the finger lifts. After that, ignore the other axis. A diagonal drag never moves the card and the carousel together.
- **Vertical movement on the gallery** belongs to the card drag, not the gallery. Only horizontal movement on the gallery moves the photos.
- **Scroll goes first.** If the content is scrolled down at touch start, a drag down scrolls. A drag down collapses or closes the card only when the content was at the top at touch start, and the drag was vertical.
- **Taps stay taps.** Movement smaller than the slop is a tap. The pan must not swallow taps on pins, the X button, the toggle, or charger points.
- **Direction sheet:** while the `DirectionConfirmation` sheet is open, the card drag and the station swipe are off.
- Put the axis decision in a pure helper, for example `getAxisLock(dx, dy, slop)`, and test it if the project has a test setup.
- Check the installed Gesture Handler version's docs for how to make a pan wait for, or run beside, a scroll view or another pan (activation and failure offsets, simultaneous or exclusive handling). Do not use the old v2 API from memory.
- Check whether the `react-native-reanimated-carousel` version installed in the carousel plan lets you set the activation and failure offsets of its pan (for example, a prop to configure its pan gesture). Do not assume it does. If it does not, say so and stop to ask me.
- **The carousel is already built** (Stage 6). Apply the station-swipe rows of the table too, and test them with the carousel. Fix any conflict between this drag and the swipe.

## Assumed Details (Change If Needed)

- The card keeps starting open, as in section 2.2.
- The snap threshold is one third of the travel, and a fast flick also counts.
- The axis lock slop starts at about 8 px.
- The Android back button collapses first, then closes.
- The drag works on the whole card, including the gallery frame for vertical moves, and not on the scrolling content while it is scrolled.
- Hook, helper, and constant names above are suggestions.

## Verification Checklist

- [ ] `timeout 180 npx tsc -p tsconfig.check.json` and `npx expo lint` do not rise above the baseline.
- [ ] No file exceeds 200 lines, and new files aim for 150 or fewer.
- [ ] The X button closes the card with the exit animation.
- [ ] Tapping the map outside the card closes it.
- [ ] Tapping the open station's pin closes it. Tapping another pin switches stations.
- [ ] Taps inside the card never close it, and an extra tap during the exit does nothing.
- [ ] The card still starts open with the slide-open animation, and the toggle still works, as in section 2.2.
- [ ] A drag down from the open card collapses the content and never closes the card, even when long and fast.
- [ ] After collapsing, a new swipe down closes the card. Lifting the finger is needed in between.
- [ ] A drag up from the collapsed card opens the content again. A short, slow drag springs back.
- [ ] Drags and toggle taps are ignored while the snap animation runs.
- [ ] The toggle and the drag always agree on the state.
- [ ] A sideways swipe on the gallery moves only the gallery. A vertical drag that starts on the gallery moves the card.
- [ ] A scrolled content area scrolls first, and the card collapses only when the content was at the top.
- [ ] A diagonal drag does only one thing.
- [ ] Taps on pins, the X button, the toggle, and charger points still work.
- [ ] The card drag is off while the direction sheet is open.
- [ ] With the carousel from Stage 6: a horizontal swipe changes the station, a vertical drag never does, and the two never fire together.
- [ ] `FilterDropdown` and `DirectionConfirmation` behave exactly as before.
