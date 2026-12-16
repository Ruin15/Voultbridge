# STATION_CARD_BEHAVIOR_FIX.md

This is the reference for the Stage 6 fix. It fixes the station card carousel, the map pins, the `myLocationBtn`, the card drag and exit, the gallery, the charger tickets, and the screen padding of the Station tab. The agent must use this file as the source of truth for the output.

Do the fix first. Stage 7 starts only after I say **Proceed**.

## How to run it

- Follow `AGENTS.md`. Do not edit it. It wins over this file.
- This file wins over `STATION_CAROUSEL_PLAN.md` Part 4 and over `STATION_CARD_DRAG_PLAN.md` where they differ. Where this file is silent, those plans still apply.
- The drag, collapse, and three-way exit from `STATION_CARD_DRAG_PLAN.md` (Parts 1 to 3) are done **in this fix**, with the rules in Section 6. Stage 7 then becomes a final check of that plan's checklist and does not rebuild anything.
- Work one section at a time, in the order of "Order of work". Finish and check each before the next.
- Read the existing code first and use its names. Names in this file are suggestions. Do not invent function, prop, hook, or package names. If you are not sure something exists, write "I am not sure."
- Before using a Reanimated, Worklets, Gesture Handler, `react-native-maps`, or `react-native-reanimated-carousel` API, read the docs for the installed version. Do not answer from memory.
- Keep each file to 150 lines or fewer (the soft limit in `AGENTS.md` is 150 to 200). Use constants for numbers and colors. No `console.log`. Never print, log, or save the user's coordinates.
- Use `.get()` and `.set()` on shared values. Any function that runs on the UI thread, and every helper it calls, needs the `'worklet'` directive. Do not call JS-only functions from a worklet. That includes `unit(...)`, state setters, and the map camera. Use `scheduleOnRN` from `react-native-worklets` to start JS work from the UI thread. Do not use inline arrow functions inside worklets. This prevents the `_temp2` Remote Function crash from coming back.

## Not to do

- Do not create or edit any `.md` file, and do not create another plan.
- Do not delete any function that already exists in my code. If a change would replace one, keep its behavior.
- Touch only the components named in this file. Do not refactor, rename, or move anything else.
- Do not change `FilterDropdown`, `DirectionConfirmation`, the Figma designs, or the section 2.2 behavior of `STATION_PLAN.md` (the card opens expanded with the `ChargersDropdownContent` open, and the toggle stays).
- Do not run `git commit`, `git push`, `git stash`, `git reset`, and do not create branches.
- Do not install, remove, or change dependencies. Do not edit `app.json` or the Babel config. If a fix needs one of these, stop and ask me.

## Reference images

1. **White map screen (the card carousel reference, not the gallery).** One card sits in the center of the screen above the tab bar. The cards on the left and right edges peek in at the sides, so the cards line up in a row. The location button sits above the row, at the right.
2. **Current VoltBridge screen.** The card is collapsed (I collapsed it). Notice the problems: the card is pushed to the left and is narrower than the screen, it is not centered, and the cards of other stations are stacked behind it.

## What is wrong now and what must happen

| Area | Wrong now | Required |
| --- | --- | --- |
| Carousel | All cards stack on each other, and they swipe only right to left | Cards line up in one horizontal row, like the white reference image |
| Entrance | The slide-up replays on every swipe | The slide-up plays only when a MapPin is tapped. The slide-down plays only on exit |
| Swipe | Works on an open card, and it fires while I drag the gallery | The station swipe works only while the card is collapsed |
| Pin tap | Does not show the tapped station | Shows the station of the tapped pin |
| Position | The card is shrunk to one side | The card is centered |
| Pins | Pin growth is not tied to the chosen station | The chosen station's pin grows, as in Section 4 |
| `myLocationBtn` | Moves the camera only | Has a "centered" state and a zoom-in tap, as in Section 5 |
| Gallery | The highlighted image is not centered, and it cannot be dragged | Centered, draggable when the card is expanded, endless, no indicator |
| Tickets | Not one ticket per charging point, and no sorting | One ticket per charging point, sorted, with the right disabled states |

## Order of work

1. Section 9 (the swipe list), because the carousel needs it.
2. Section 1 (carousel layout) and Section 2 (entrance and exit).
3. Section 3 (swipe only when collapsed) and Section 6 (drag and exit).
4. Section 4 (MapPin) and Section 5 (`myLocationBtn`).
5. Section 7 (gallery) and Section 8 (charger tickets).
6. Section 10 (Station tab padding).

## Section 1: Carousel layout

- The cards line up in **one horizontal row**. The active card is centered on the screen. The previous and next cards sit at the left and right of it, in the same row. Do not stack them.
- Card width: screen width minus the peek (the old plan used 72 as `STATION_CARD_PEEK`). The card is **centered**, with equal space at the left and right. Tune the peek and the gap to match the white reference image. Keep them in the constants file.
- Neighbor scale stays at 0.94 (`NEIGHBOR_SCALE`).
- Neighbors are visible **only when the card is collapsed**. They fade in at the left and right sides after the card collapses, and fade out when the card expands or closes (Section 3).
- Every neighbor card is collapsed. It stays collapsed until it becomes the active card and I expand it.
- The carousel does not loop. It stops at the first and last card.
- Render only the active card and its two neighbors (as the carousel plan says).
- Read the `react-native-reanimated-carousel` v5 docs for how to set `itemSize`, the gap, and the centered alignment. Do not assume a prop exists.

**Done when:** in collapsed mode the cards are in one row like the white image, the active card is centered, and the neighbors peek at both sides.

## Section 2: Entrance and exit animation

- The slide-up from the bottom plays **once**, when I tap a MapPin and no card is open. The card enters **expanded**, not collapsed.
- Swiping from one card to another does **not** replay the slide-up. The cards only slide horizontally.
- The slide-down plays only on exit: the X button, tapping the map, or tapping the open station's pin (Section 6).
- Tapping the pin of another station while a card is open: the open card slides down, and the new station's card slides up, expanded (as in section 2.1 of `STATION_PLAN.md`). The camera moves to the new station.
- Find where the slide-up is triggered now. It probably runs when the active card changes. Move it so it runs only when the card mounts from a pin tap.

**Done when:** swiping never replays the slide-up, and a pin tap always plays it.

## Section 3: Swipe only when the card is collapsed

The state at the moment the finger touches decides what the touch can do.

| Card state | Horizontal swipe on the card | Horizontal swipe on the gallery |
| --- | --- | --- |
| Expanded | **Off.** The station never changes | Moves the gallery photos |
| Collapsed | Changes the station | The gallery is hidden in collapsed mode |
| Closing | Off. No card moves | Off |

- Turn the carousel's swiping off while the card is expanded or closing. Read the v5 docs for the prop or gesture setting that does this. If there is none, say so and stop to ask me.
- No automatic or timed advance to the next card. Only my swipe changes the station.
- Swipe direction is a normal carousel: dragging right-to-left shows the card on the right, and dragging left-to-right shows the card on the left. Section 9 says which stations are on each side.
- Apply the one-axis-per-touch rule from `STATION_CARD_DRAG_PLAN.md` Part 3. A horizontal swipe changes the station, a vertical drag never does, and a diagonal drag does only one of them.
- When the swipe settles on a card, the camera moves to that station (center only, no zoom change) and that station's pin grows (Section 4). Do not move the camera while I am dragging.
- Swiping to another station clears the selected charger point and hides START CHARGING.

**Done when:** an expanded card never changes station, and a collapsed card changes station only by my horizontal swipe.

## Section 4: MapPin behavior

- Tapping a pin opens **that station's card** (Section 2). The row starts at that station.
- The chosen station's pin grows (the normal and active sizes from the carousel plan, two sizes only). When I swipe to another card, that station's pin grows and the previous one goes back to normal, and the camera moves to the new station.
- If no station is chosen, **no pin is grown**. Closing the card puts every pin back to normal.
- Pins grow **only when the map is zoomed out**, so that all station pins are in view. When the map is zoomed in close, the active pin stays at normal size.
  - How to measure "zoomed out" must work on Android and iOS. Read the `react-native-maps` docs first (the Google camera uses `zoom`, and the Apple camera uses `altitude`, so one value may not exist on both). A region delta from the map's region callback is one option. Keep the limit in a constant such as `PIN_GROW_MAX_ZOOM_OUT`.
  - Update it only when the map stops moving, not on every frame.
- Keep `tracksViewChanges` off on every pin that is not changing size. Turn it on only while the size changes.
- Keep the pin and map press separation: one tap never fires both a pin press and a map press.
- Do not change how a pin looks (`stationIndicatorBtn`), only its size and press behavior.

**Done when:** a pin tap shows the right card, the active pin is the only grown pin, and no pin grows when nothing is chosen.

## Section 5: `myLocationBtn` added function

Keep what it does now: a tap moves the camera to the user's location, with the travel animation. It does not zoom in on that first tap.

Add a "centered" state and a zoom-in tap:

| Situation | Button look | Tap does |
| --- | --- | --- |
| Camera is not on the user | Current look | Moves the camera to the user. No zoom change |
| Camera is already centered on the user | Background `STATION_PIN_COLORS.blue`, icon white | Zooms in by 25% |

- Take the blue from `STATION_PIN_COLORS.blue` in `src/constants/station.constants.ts`. Do not hard-code a hex value. If the constant does not exist, stop and ask me.
- "Centered" means the map's center is within a small distance of the user's position (`CENTERED_TOLERANCE`, a constant). Check it when the map stops moving and after the camera animation ends, not on every frame. When I drag the map away, the button goes back to its normal look.
- "Zoom in by 25%" means the visible map area becomes 25% smaller (`MY_LOCATION_ZOOM_IN_RATIO` = 0.25). Use the camera controller the app already has (`useMapCamera`). Do not create a second way to move the camera. Read the docs for a way that works on both platforms.
- Each tap while centered zooms in one more step, up to a maximum zoom (a constant). The button stays blue while centered.
- Do not change the button's size, position, or border. Do not put any pulse code in it. Do not ask for permission on a tap if it was already answered. Keep the permission rules from `MY_LOCATION_PLAN.md`.

**Done when:** the first tap centers with no zoom, the button turns blue with a white icon when centered, and the next tap zooms in by 25%.

## Section 6: Card expand, collapse, and exit

### Drag

- The **header** of the card (the chips and the title area) is a drag area. The `CHARGERS` row and the scrollable content at the top also take part. Put a clear pan on the header so I can drag it to expand and collapse the charger content.
- Do what `STATION_CARD_DRAG_PLAN.md` Part 2 says (one source of truth `snap`, one `openProgress`, thresholds, no double action, guard while snapping). Keep the thresholds and spring settings in the constants file.

| Card state when the finger touches | Drag up | Drag down |
| --- | --- | --- |
| Expanded | Nothing | Collapses the content only. It never closes the card |
| Collapsed | Expands the content | Closes the card |

- **Expanded content scroll:** the content scrolls. When the content is at the top and I pull down, the card collapses. When I scroll up, the content only scrolls until the end, and nothing else happens. A drag down collapses the card only when the content was at the top at touch start.
- After a drag collapses the card, I must lift my finger and drag again to close it.

### One close function, three exits

The X button (top right), tapping the map outside the card, and tapping the open station's pin all call the **same close function**, with the same slide-down. A drag down on a collapsed card calls it too.

- **A drag-close must not replay the slide-down.** The card is already moving with my finger. On release, it continues from where it is and leaves the screen. Do not reset it to the top and slide it down again. Starting the exit from the card's current position does this for every exit, so use one exit animation that starts from the current position.
- The slide-down animation plays from rest for the X button, the map tap, and the pin tap.
- **While closing:**
  - the neighbor cards fade out right away, and no station card shows on the screen;
  - the station swipe is off;
  - extra close taps are ignored;
  - the camera goes back to the user's location (same camera controller, center only, no zoom change, travel animation). If there is no position, it goes back to the view from before the first card opened.
- If I tap another pin during the exit, open that station after the exit ends.
- Closing clears the selected station and the charger point, and resets the card to expanded for the next open.
- The Android back button collapses an expanded card first, and closes a collapsed card.
- Taps and swipes inside the card never close it.

### Find the cause of the broken exits first

Before changing the exit code, report the cause. Check the likely causes in `STATION_CARD_DRAG_PLAN.md` Part 1, including a wrapper that swallows touches (use `pointerEvents="box-none"` where it fits), a pin press that sets the station again, a lost `onMapPress`, and an exit animation that never reports it ended.

**Done when:** all four ways to close share one function, the drag-close does not replay the slide-down, and the camera returns to the user.

## Section 7: Gallery carousel

This is the photo gallery inside the card. It is not the station card carousel.

- The **highlighted image is centered** in the card. The other images at its sides are blurred, with the smooth, faded edges from `STATION_PLAN.md` section 2.5. When the highlight moves, the carousel slides so the new image is centered. Read the existing gallery code to find why it does not center now (the scroll offset needs to include half of the free space around each image).
- **Endless:** it loops in both directions.
- **Slideshow:** it moves to the next image on its own, with a pause between images. It runs only on the active, **expanded** card. It stops when the card is collapsed, closing, or not the active card.
- **Drag:** it is draggable when the card is expanded. This works because the station swipe is off then (Section 3). A swipe that starts on the gallery moves only the gallery.
- **After a drag:** the slideshow pauses. It starts again after **3 seconds** (`GALLERY_RESUME_DELAY`) from the image I stopped on. It never jumps back to an older image. Every new drag restarts the 3-second wait.
- **Remove the indicator** (the dots). Delete only the indicator code. Do not remove the carousel itself.
- **One image:** keep the plan's behavior, the image centered on a plain background, with no loop and no slideshow.
- **No images:** do not show the gallery area at all, and do not put any text there. The charger content simply starts at the top.
- Vertical movement on the gallery belongs to the card drag (Section 6).

**Done when:** the highlighted image is centered, the loop is endless, a drag pauses the slideshow for 3 seconds, and there is no indicator.

## Section 8: Charger tickets (charging points)

A **charging point** is one individual charger slot. It is one parking spot where one vehicle parks and charges. Each charging point has exactly one charger.

- Show **one ticket per charging point**. A station with 4 charging points shows 4 tickets. A station with 6 shows 6. The count comes from the data, not from a number in the component.
- **Sorting:** available tickets first, occupied tickets at the bottom. Keep the original order inside each group. Put the sort in a small pure helper, with a test if the project has a test setup.
- **Not clickable (display only):**
  - every occupied ticket, even when the station has free ones;
  - every ticket when the station is fully occupied;
  - every ticket when the station is under maintenance.
  They are shown with a disabled look and are marked disabled for accessibility. They never select and never show START CHARGING.
- **Available ticket tap:** the ticket background changes to `#d8e7f1` (already built, keep it), and START CHARGING slides in (not an instant appearance), as in `STATION_PLAN.md` section 2.4.
- **Tap the same ticket again:** it deselects, and START CHARGING slides out and hides.
- **START CHARGING:** while it connects, it shows the GlueStack spinner in place of the label. If the connection fails, show the top toast ticket warning from `STATION_PLAN.md`. Keep using the project's service layer, or the marked stub. Do not invent charger, OCPP, or payment details.
- If the sample data has no status for each charging point, add it only to the temporary sample folder (the one that can be deleted any time), and say so in the report. Do not change real data types in other places.

**Done when:** the ticket count matches the data, available tickets are first, occupied and maintenance tickets cannot be tapped, and the START CHARGING slide works both ways.

## Section 9: The swipe list (which stations are in the row)

This replaces the old "nearby stations in order of distance" rule.

- **Left and right of the user:** compare each station's longitude with the user's longitude. Stations on the west are on the left side. Stations on the east are on the right side. Use the in-memory position from `useUserLocation`. If there is no position, use the camera center from before the first card opened. Never log or store it.
- **Order in the row, left to right:** the left-side stations first, from the farthest to the nearest to the user, then the right-side stations, from the nearest to the farthest. The row then reads like a line through the user's position. Dragging right-to-left moves toward the right-side stations. Dragging left-to-right moves toward the left-side stations.
- **Which stations are in the row:** leave out every station that is **fully occupied** or **under maintenance**. Availability does not change the order. It only filters.
- **Start of the row:** the row starts at the station of the pin I tapped. If the tapped station is fully occupied or under maintenance, its card still opens, but it is alone, and the station swipe has nothing to move to.
- Keep the number of stations in the row in a constant (read the existing `getNearbyStations` first). Put the sorting and filtering in a pure helper, with tests if the project has a test setup.
- Keep it backend-ready. The sample stations feed the list while the switch is on, as before.

**Done when:** the row follows the side and distance order, and no full or maintenance station is in it.

## Section 10: Station tab padding

- The padding at the left and right of the Station tab screen is too big and not consistent. Lower it so the components take a little more space and stretch.
- Change only the Station tab. Find where the horizontal padding is set (probably one constant or one container) and change that one place. Do not change other tabs.
- Report the old and the new value. Put the new value in a constant, from `useResponsiveUnit()`. Check the Figma file for the spacing. If Figma is unclear, ask me.
- Do not move or resize the header, the map controls, the tab bar, or the card layout beyond the padding.

## Files (suggestions, follow the `AGENTS.md` layout)

```
StationCarousel/            // existing, fix the layout, gating, and entrance
StationCard/                // existing, header drag, close function, ticket list
  hooks/useCardDragMotion.ts
  helpers/cardDrag.helpers.ts
  helpers/chargerTickets.helpers.ts     // the sort and the disabled rules
StationGallery/             // existing, centering, endless, pause and resume
myLocationBtn/              // existing, centered state and zoom-in tap
useMapCamera.ts             // existing, add the zoom-in step
getNearbyStations.ts        // existing, side order and filter
```

Put new numbers in the existing constants files, such as `stationCarousel.constants.ts`, `stationCard.constants.ts`, and `station.constants.ts`.

## Assumed details (change if needed)

- The normal carousel direction is used. The tap on another pin while a card is open exits the old card and enters the new one, expanded.
- The tapped station always opens, even if it is full or under maintenance, but it is not part of the swipe row then.
- Each tap on `myLocationBtn` while centered zooms in one more 25% step, up to a maximum.
- Pins grow only below a zoom-out limit, measured in a way that works on both platforms.
- The drag works on the header, the `CHARGERS` row, and the content at the top.
- All names, the peek size, the tolerance, and the delays are starting points, tuned on a device.

## Checks

1. At the start, run both commands and record the baseline counts:
   - `timeout 180 npx tsc -p tsconfig.check.json`
   - `npx expo lint`
2. After the fix, run them again. The counts must not rise above the baseline. Do not hide or silence any error. `npx expo lint` skips the root `components` folder. Do not change that.
3. Run the tests for the files you changed, if the project has a test setup.
4. Search for any non-worklet function called inside a UI-thread callback.

## Verification checklist

- [ ] The cards are in one horizontal row like the white reference image, and the active card is centered.
- [ ] Neighbors peek in at both sides, scaled to 0.94, only while the card is collapsed.
- [ ] The slide-up plays only on a pin tap, never on a swipe. The slide-down plays on exit.
- [ ] The card enters expanded.
- [ ] An expanded card never changes station. A collapsed card changes station only by my horizontal swipe.
- [ ] There is no automatic advance to the next station.
- [ ] Tapping a pin shows that station's card. Tapping the open pin closes it. Tapping another pin switches.
- [ ] The active pin is the only grown pin. With no chosen station, no pin is grown. Pins grow only when zoomed out.
- [ ] The camera moves to the new station after a swipe, and the zoom does not change.
- [ ] The first tap on `myLocationBtn` centers with no zoom. When centered, it is `STATION_PIN_COLORS.blue` with a white icon. The next tap zooms in by 25%.
- [ ] The header drag expands and collapses the content. An expanded card never closes from one drag.
- [ ] A drag down on a collapsed card closes it without replaying the slide-down.
- [ ] The X button, the map tap, the open pin tap, and the drag all use one close function.
- [ ] While closing, no station card shows, no swipe works, and the camera returns to the user.
- [ ] The Android back button collapses first, then closes.
- [ ] The highlighted gallery image is centered, the others are blurred, and the loop is endless.
- [ ] A gallery drag pauses the slideshow for 3 seconds, then it continues from the current image.
- [ ] The gallery indicator is gone. With no images, there is no gallery area and no text.
- [ ] One ticket per charging point, available first, occupied last.
- [ ] Occupied tickets, all tickets of a full station, and all tickets of a maintenance station cannot be tapped.
- [ ] START CHARGING slides in and out, shows the spinner while connecting, and warns on a failure.
- [ ] No full or maintenance station is in the swipe row. The row follows the side and distance order.
- [ ] The Station tab padding is lower and the components stretch more. Other tabs are the same.
- [ ] Nothing that already worked was removed. `FilterDropdown` and `DirectionConfirmation` behave as before.
- [ ] No file is over 200 lines. No `console.log`. No coordinates are logged or saved.
- [ ] TypeScript and lint counts did not rise above the baseline.

## Report

After the fix, report in this format:

1. **Cause** of the broken exits and the wrong carousel (file and line).
2. **What changed:** one short line per section.
3. **Checks:** TypeScript and lint counts, baseline and after.
4. **Checklist:** each item as verified by code, or not verifiable.
5. **Manual device checklist** for what you could not run (Android and iOS, in Expo Go).
6. **Files changed:** created, modified, deleted, with full paths.
7. **Deviations and questions:** where you followed `AGENTS.md` over this file, anything you were not sure about, and anything I must decide.
8. End with: `Station card behavior fix is done. Stage 7 is not started. Waiting for your Proceed.`

Then stop. Make no more changes until I answer.
