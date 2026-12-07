# STATION_PLAN.md

Improvement plan for `StationCard`, `ChargersDropdownContent`, and `StationDetailsScreen`.

## Ground Rules (All Phases)

- Follow `AGENTS.md` and do not edit it. If it conflicts with the Figma design, `AGENTS.md` wins.
- Keep every code file at 150 lines or fewer, readable and clean.
- Keep the code backend-ready. Do not hard-code station, charger, or gallery data.
- Use `lucide-react-native` for all icons.
- The map is still a static image. Do not implement Google Maps in this plan.
- `useResponsiveUnit()` returns a JS function, not a worklet. Calculate sizes outside worklets.
- Do not modify `useUnfoldMotion` or `useVehicleMenuMotion`.
- Use only installed packages. Do not add a carousel library. This plan adds no new dependency.
- Swiping between nearby stations is not part of this plan. It is planned separately in `STATION_CAROUSEL_PLAN.md`.
- Finish and verify Phase 1 before starting Phase 2.

## Phase 1: Share Code Between StationCard and StationDetails

**Problem:** `components/Modal/StationCard/StationCard` and `screens/StationDetails` duplicate components, hooks, types, helpers, and constants.

**Goal:** Each shared item exists once, in a new shared folder, and both places import it.

1. List every duplicated item in both places before moving anything. Where two copies behave differently, note the difference and preserve each behavior.
2. Create a shared folder, for example `components/Station/shared/`, with `components/`, `hooks/`, `types/`, `helpers/`, and `constants/`. Adjust the names if `AGENTS.md` requires it.
3. Move the duplicated items there, update all imports, and delete the old copies.
4. Give shared components a `variant` prop: `'card' | 'screen'`.
5. Keep sizes, spacing, padding, and font sizes for each variant in one constants map. Start from the values each side uses today.
6. Keep code used by only one side in its own folder.

**Done when:** no duplicates remain, and both the card and the screen look and behave as before.

## Phase 2: Interaction and UI Improvements

### 2.1 StationCard Slide Animation

- Replace the unfold effect (rotation and bottom hinge) with a slide-up from the bottom.
- The card rests in the same place as today: centered on the screen, above the tab bar.
- On close, slide it back down, then unmount it.
- When a different pin is tapped, slide the old card down, then slide the new card up.
- Replace `useCardUnfoldMotion` with a card-only slide hook, such as `useCardSlideMotion`.

### 2.2 ChargersDropdownContent

- Its open state defaults to `true` every time a StationCard appears, including after switching pins.
- Keep the toggle so the user can collapse and reopen it.
- Animate it sliding open after the card arrives, and sliding closed when collapsed. Clip the content while it moves.

### 2.3 Closing the StationCard

Provide three ways to close the card. All three must use the same close function and exit animation.

1. Tap the close button (`X` icon) at the top-right corner.
2. Tap the map background outside the card.
3. Tap the pin of the station that is currently open.

Taps and swipes inside the card must not close it. Closing resets the selected charger point.

### 2.4 Charger Point Selection and START CHARGING (Card and Screen)

**Selected charger point**

- Change the background of the selected `ChargerPointCard` to `#d8e7f1`. Its current path is `components/Modal/StationCard/components/ChargerPointCard/ChargerPointCard`; Phase 1 may move it to the shared folder.
- Store the color as a shared constant or theme token, following `AGENTS.md`.
- Allow only one selection at a time. Tapping the selected point again clears it and restores its default background.

**Button row layout and animation**

| State | Direction button | START CHARGING button |
| --- | --- | --- |
| Default (no selection) | Fills the full row | Hidden, takes no space |
| Point selected | Slides from left to right, shrinking toward the right side | Bounces into the space opened on the left |
| Point deselected | Slides back from right to left until it fills the row | Bounces out |

- Run both animations from the same selection state, so they stay in sync.
- Animate the Direction button's width and position. Do not stretch or squash its icon and label.
- Switching from one point to another keeps this layout and does not replay the animations.
- If the user selects and deselects quickly, reverse smoothly from the current position.
- Keep the row height steady so the content around it does not jump.

**START CHARGING action**

- On tap, run a `startCharging(stationId, chargerPointId)` function that starts the connection to that point.
- While connecting, replace the `START CHARGING` label with the GlueStack `Spinner` component. Keep the button the same size, disable it, and block repeated taps.
- If the `Spinner` is not in the project yet, add it with the GlueStack CLI.
- If the connection fails, show the error ticket (below), stay on the current view, and restore the button label.
- On success, hand off to the charging transaction page. That page does not exist yet, so keep the function and mark the spot:

```ts
// TODO(CHARGING_TRANSACTION): navigate to the charging transaction page here,
// passing stationId and chargerPointId. The page is not implemented yet.
```

**Connection error ticket**

- Show a pop-up ticket **only** when connecting to the charger fails. Do not show it while loading or on success.
- Build it as a ticket-style GlueStack `Toast` at the top of the screen, below the safe area. Add `Toast` with the GlueStack CLI if needed.
- Match the ticket styling used in the app and Figma. Include a lucide icon (for example, `TriangleAlert`), a "Connection failed" title, the charger point name, and a short reason.
- The ticket disappears on its own. Show only one at a time, even after repeated failures.
- Keep the charger point selected so the user can try again.

### 2.5 Direction Button (Card and Screen)

- Add a lucide icon (for example, `Navigation`) beside the label.
- Scale the button down using these new values for both variants: `fontSize: unit(8)` and `minHeight: unit(40)`.
- Scale the icon and padding to match, and make sure they do not force the button taller.
- Keep a comfortable touch area. Add `hitSlop` if the rendered button is smaller than 44 x 44.
- The icon and label must stay readable at both full and reduced width.
- Tapping the button opens the `DirectionConfirmation` sheet. Its animation and behavior are in section 2.8.

### 2.6 Gallery Carousel (Card and Screen)

Build one shared carousel with the installed Reanimated and Gesture Handler, using GlueStack building blocks. The current gluestack-ui v5 component list has no Carousel.

**Layout and depth**

- **Front image:** center it in the frame, keep it sharp, and highlight it at full size.
- **Back images:** let the previous and next images peek out partly behind it, smaller and blurred.
- **Smooth edges:** use rounded corners and a soft feathered fade (`expo-linear-gradient`) so the blurred images have no hard edges.
- **Faded shadows:** give the images soft, low-opacity shadows, stronger on the front image. Check them on both Android and iOS.
- **Blur:** use the installed `expo-image` (`blurRadius`). Cross-fade between blurred and sharp layers instead of animating the blur radius.
- **Transitions:** scale, blur, shadow, and position change smoothly as an image moves to or from the front.

**Behavior**

- **Centering:** measure the frame width and balance the side spacing, including enough right padding, so each front image stops exactly at the center.
- **Dots:** show one dot per real image. The active dot must match the front image after both automatic and manual slides.
- **Auto-slide:** advance every 3 seconds. Keep this value in the constants.
- **Manual swipe:** pause while the user drags, then continue from the image where the user stopped.
- **Endless loop:** after the last image, the first image enters from the same side. There must be no rewind, jump, or replayed animation.
- **Gestures:** a horizontal swipe must not block vertical scrolling or close the card.
- **Cleanup:** stop the timer when the card closes, the dropdown collapses, or the screen loses focus.

**Edge cases**

- **One image:** center it, keep it sharp with soft shadows on a plain background, disable sliding, and hide the dots. Show no blurred copies.
- **Two images:** the other image may appear on both sides. Test that the loop stays seamless.
- **No images:** show a placeholder.

### 2.7 Loading Skeletons

- Create skeletons for `StationCard`, `ChargersDropdownContent`, and `screens/StationDetails/StationDetailsScreen`.
- Use the GlueStack `Skeleton` component. If it is not in the project yet, add it with the GlueStack CLI.
- Match the real layout and variant sizes so nothing jumps when data arrives.
- Share the skeleton pieces between the card and the screen.
- Drive them from the data hook's loading state. Do not use fake delays.

### 2.8 DirectionConfirmation Sheet (Card and Screen)

**Goal:** `DirectionConfirmation` opens and closes like the `FilterDropdown` sheet and backdrop. The Direction button on both `StationCard` and `StationDetails` opens it.

- Component: `src/components/Modal/StationCard/components/DirectionConfirmation/DirectionConfirmation`. Phase 1 may move it to the shared folder, since both the card and the screen use it.

**Behavior**

- **Entrance:** the backdrop grows as a circle from the top right corner, the same direction as `FilterDropdown`. The sheet slides up while the circle grows.
- **Draggable sheet:** the user can drag the sheet down. Dragging past the dismiss point, or flicking down fast, closes it. Otherwise it springs back.
- **Backdrop tap:** tapping the backdrop closes the sheet.
- **Exit:** the sheet slides down and the backdrop circle shrinks back to the top right corner. All three exits (drag, backdrop tap, Android back button) use the same close function and the same exit animation.
- **Touches:** taps inside the sheet must not close it. Opening it must not close the `StationCard`.
- **Lifecycle:** if the card closes or the screen loses focus while the sheet is open, close the sheet without a stuck backdrop.
- Mount the sheet in the same overlay layer as `FilterDropdown`, so the backdrop circle covers the whole screen. Check how `FilterDropdown` is mounted first.

**Reuse the existing FilterDropdown code. Do not copy it.**

Read each file before using it. Import from these paths:

- `src/components/FilterDropdown/hooks/useFilterDropdownMotion`
- `src/components/FilterDropdown/hooks/useFilterDropdownDrag`
- `src/components/FilterDropdown/hooks/useFilterDropdownAnimatedStyles`
- `src/components/FilterDropdown/hooks/useFilterDropdownValues`
- `src/components/FilterDropdown/hooks/useFilterDropdownViewport`
- `src/components/FilterDropdown/helpers/filterDropdown.helpers`

If a hook or helper reads `filterDropdown.constants` directly, do not copy it. Add an optional constants parameter that defaults to the `FilterDropdown` constants, and pass the `DirectionConfirmation` constants from the new sheet. `FilterDropdown` must look and behave exactly as before, so test it after the change. If a hook needs a change beyond that, stop and report it, instead of forking the hook.

**Separate constants**

- Create a separate constants file for `DirectionConfirmation`, for example `DirectionConfirmation/constants/directionConfirmation.constants.ts`. Match the naming style of `src/components/FilterDropdown/constants/filterDropdown.constants`.
- Use the same keys and shape as the `FilterDropdown` constants, so the shared hooks accept both. Start from the same values and change only what the direction sheet needs, such as the sheet height, backdrop color, and durations.
- Do not import values from `filterDropdown.constants` into the new file, and do not edit that file for direction needs.
- Keep sizes in the `variant`-aware constants map from Phase 1 where they differ between the card and the screen.
- Keep each file at 150 lines or fewer. Split the sheet into small components if needed.

## Assumed Details (Change If Needed)

- Unavailable charger points cannot be selected.
- The auto-slide interval is 3 seconds.
- The error ticket disappears after 4 seconds.
- Charger point selection is locked while connecting.
- Closing the card or leaving the screen while connecting cancels the attempt, with no error ticket.
- The shared folder and new hook names above are suggestions.

## Verification Checklist

- [ ] `npx tsc --noEmit -p tsconfig.check.json` and `npm run lint` show no new errors. Leave the known web-component errors in root `components/ui`.
- [ ] No file exceeds 150 lines, and no duplicated station code remains.
- [ ] The card slides up and down, and all three close methods work.
- [ ] The dropdown starts open every time and can still be toggled.
- [ ] START CHARGING bounces in and out, and the `TODO(CHARGING_TRANSACTION)` comment is present.
- [ ] The spinner replaces the START CHARGING label while connecting.
- [ ] The top ticket toast appears only on a connection error and dismisses itself.
- [ ] The selected charger point turns `#d8e7f1` and reverts when deselected.
- [ ] The Direction button fills the row by default, slides right on selection, and slides back on deselection.
- [ ] The Direction button has its icon and uses `fontSize: unit(8)` and `minHeight: unit(40)`.
- [ ] The `DirectionConfirmation` backdrop grows from the top right corner, and the sheet slides up.
- [ ] The sheet closes by dragging down, by tapping the backdrop, and with the Android back button, with the same exit animation.
- [ ] `DirectionConfirmation` imports the `FilterDropdown` hooks and helpers, has its own constants file, and duplicates no code.
- [ ] `FilterDropdown` looks and behaves exactly as before.
- [ ] The carousel loops endlessly, resumes after a swipe, and keeps its dots accurate.
- [ ] Side images are smaller and blurred with soft edges and shadows, and the front image is sharp and centered.
- [ ] A single image is centered on a plain background, without sliding or dots.
- [ ] All three skeletons appear while loading.
- [ ] Card and screen variants are checked on a small and a large phone.
