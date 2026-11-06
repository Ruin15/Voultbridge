# Navigation, Tween Animations, and Gestures

This document describes the current implementation in the app. The root navigation shell keeps the NavBar mounted while route content changes. The Stack uses no screen transition; the NavBar indicator animates on pan release and tab press, while route changes synchronize its position immediately.

## Route Structure

The root layout wraps Expo Router in `GestureHandlerRootView`, then the Gluestack provider and a persistent `NavigationShell`. The shell renders the Stack and NavBar as siblings; the Stack has `headerShown: false` and `animation: 'none'`. Only the active route is represented below; it does not render every route's screen at once.

```mermaid
flowchart TD
  Root[RootLayout]
  Root --> GestureRoot[GestureHandlerRootView]
  GestureRoot --> Provider[GluestackUIProvider]
  Provider --> Shell[NavigationShell<br/>persists across routes]
  Shell --> Stack[Expo Router Stack<br/>headerShown false, animation none]
  Shell --> PersistentNav[NavBar<br/>route-derived active tab]
  Shell --> BlurRegistration[Map blur-target registration context]

  Stack --> RouteStations[Route /]
  RouteStations --> Index[Index]
  Index --> StationShell[TabScreen: Stations]
  StationShell --> StationRoot[Screen View]
  StationRoot --> MapTarget[BlurTargetView]
  MapTarget --> MapImage[Map Image]
  MapTarget --> StationMarkers[StationIndicatorBtn x 5]
  MapTarget --> LocationDot[LinearGradient location marker]
  StationRoot --> MapHeader[Header View]
  MapHeader --> Logo[Logo]
  MapHeader --> Vehicle[SelectVehicle]
  Vehicle --> VehicleBlur[BlurView targeting map]
  MapHeader --> Search[SearchBtn]
  MapHeader --> Filter[FilterBtn]
  StationRoot --> Wallet[WalletBtn]
  StationRoot --> MyLocation[MyLocationBtn]
  StationRoot --> LabLink[Link to /animation-lab]
  StationRoot --> StationModal[StationCard, conditional on selection]

  Stack --> RouteSessions[Route /sessions]
  Stack --> RouteScan[Route /scan]
  Stack --> RouteInbox[Route /inbox]
  Stack --> RouteAccount[Route /account]
  RouteSessions --> SampleSessions[SampleTabScreen: Sessions]
  RouteScan --> SampleScan[SampleTabScreen: Scan]
  RouteInbox --> SampleInbox[SampleTabScreen: Inbox]
  RouteAccount --> SampleAccount[SampleTabScreen: Account]
  SampleSessions --> SampleShellSessions[TabScreen]
  SampleScan --> SampleShellScan[TabScreen]
  SampleInbox --> SampleShellInbox[TabScreen]
  SampleAccount --> SampleShellAccount[TabScreen]
  SampleShellSessions --> TitleSessions[Content View > Text: Sessions]
  SampleShellScan --> TitleScan[Content View > Text: Scan]
  SampleShellInbox --> TitleInbox[Content View > Text: Inbox]
  SampleShellAccount --> TitleAccount[Content View > Text: Account]
  Index -. registers BlurTargetView ref .-> BlurRegistration

  Stack --> RouteLab[Route /animation-lab]
  RouteLab --> Lab[AnimationLabScreen]
  Lab --> LabRoot[GestureHandlerRootView]
  LabRoot --> Scroll[ScrollView]
  Scroll --> LabContent[Controls and preview]
  LabContent --> PreviewDetector[GestureDetector: preview pan]
  PreviewDetector --> PreviewSurface[Preview View]
  PreviewSurface --> PreviewMarker[Animated.View marker]
```

The four sample routes share one `SampleTabScreen`; each renders its title inside a content-only `TabScreen`. The Stations route supplies the map, header controls, and conditional station card as `TabScreen` children and registers its map blur target with the persistent shell. The animation lab is a separate Stack route; the NavBar stays mounted but is hidden on routes that are not tabs.

## NavBar Component Diagram

The `Animated.View` is the NavBar's positioned wrapper. It has no entrance animation. It stays anchored to the bottom and uses top padding of `unit(16)` plus bottom padding of `Math.max(unit(16), insets.bottom)` so the blur bar clears the system safe area. The gesture detector wraps only the blur bar. Inside the blur bar, the indicator and tab buttons are siblings; the indicator is absolutely positioned and has `pointerEvents="none"`, so it follows the gesture without blocking button presses.

```mermaid
flowchart TD
  NavigationShell[NavigationShell]
  NavigationShell --> NavBar[Persistent NavBar]
  NavBar --> Wrapper[Animated.View<br/>absolute bottom, safe-area padded wrapper]
  Wrapper --> Detector[GestureDetector<br/>NavBar pan]
  Detector --> Blur[BlurView<br/>bar surface and layout]

  Blur --> Indicator[Animated.View<br/>moving highlight, pointerEvents none]
  Indicator --> IndicatorStyle[useAnimatedStyle<br/>centered bounds and diameter]
  IndicatorStyle --> PositionX[Shared value: positionX]
  IndicatorStyle --> PositionY[Shared value: positionY]
  IndicatorStyle --> IndicatorScale[Shared value: indicatorScale]
  Blur --> Trails[Two translucent drag echoes]

  Blur --> Stations[Pressable: Stations]
  Blur --> Sessions[Pressable: Sessions]
  Blur --> Scan[Pressable: Scan]
  Blur --> Inbox[Pressable: Inbox]
  Blur --> Account[Pressable: Account]
  Stations --> StationIcon[View + IconImage]
  Sessions --> SessionIcon[View + IconImage]
  Stations --> StationMask[IconWithOverlapMask<br/>white copy clipped to indicator]
  Sessions --> SessionMask[IconWithOverlapMask<br/>white copy clipped to indicator]
  Inbox --> InboxMask[IconWithOverlapMask<br/>white copy clipped to indicator]
  Account --> AccountMask[IconWithOverlapMask<br/>white copy clipped to indicator]
  Scan --> ScanGradient[Gradient always mounted]
  Scan --> ScanSolid[Selected or pressed solid overlay]
  Scan --> ScanContact[Animated contact fill<br/>scanContactProgress]
  ScanGradient --> ScanIcon[IconImage]
  ScanSolid --> ScanIcon
  ScanContact --> ScanIcon
  Stations --> Labels[Text labels]
  Sessions --> Labels
  Scan --> Labels
  Inbox --> Labels
  Account --> Labels
  Stations -. onLayout measures center .-> Centers[tabCenters state]
  Sessions -. onLayout measures center .-> Centers
  Scan -. onLayout measures center .-> Centers
  Inbox -. onLayout measures center .-> Centers
  Account -. onLayout measures center .-> Centers
  Centers --> Pan[Pan reads measured centers]
  Pan --> PositionX
  Pan --> PositionY
  Pan -. completed snap .-> Schedule[scheduleOnRN: setActiveTab]
  Stations -. press .-> PressAnimation[220 ms Easing.out Easing.cubic]
  Sessions -. press .-> PressAnimation
  Scan -. press .-> PressAnimation
  Inbox -. press .-> PressAnimation
  Account -. press .-> PressAnimation
  PressAnimation -. completed .-> Schedule
  Schedule -. label .-> RouteShell[NavigationShell maps label to route]
  RouteShell -. router.replace .-> Stack[Expo Router Stack]
```

The dotted connections are data/control flow, not parent-child render relationships. `tabCenters` stores each tab's measured center from its `onLayout` callback. The indicator does not move the tab buttons. While dragging, its circular clipping window reveals a white copy of each non-Scan icon only where they overlap; this temporary effect is separate from route selection.

## NavBar Gesture Flow

1. Each `Pressable` measures its center during layout. The indicator stays hidden until all five centers have been recorded.
2. `NavigationShell` derives `activeTab` from `usePathname`. If the route changes independently (such as a deep link), the NavBar sets the highlight directly to the measured center without a timing animation.
3. The pan gesture is attached to the NavBar `BlurView`. Horizontal movement beyond 6 points activates it; vertical movement beyond 16 points before activation fails the gesture.
4. On activation, the current indicator animation is canceled, the starting X position is saved, and the drag state becomes active.
5. On update, the indicator X position follows the finger's translation and is clamped between the first and last tab centers. The tab row itself does not move. Its direction controls two low-opacity trailing echoes.
6. Each non-Scan icon has a circular clipping mask centered on the indicator. Its base copy is always gray, and a white copy is visible only inside the mask; uncovered portions remain gray. The mask stays aligned to the icon while the indicator settles, and passing over an icon does not change `activeTab`.
7. As the indicator touches Scan, contact progress follows its horizontal distance from the measured Scan center. The indicator grows to the Scan button diameter and aligns vertically to its measured center as progress reaches one. A centered solid-color contact fill grows over the always-mounted gradient. On release or tab press, the scale and fill settle to Scan's full size when Scan is selected, or back to the standard size and empty fill for another tab.
8. On release, the nearest measured center is selected by horizontal distance. A canceled gesture selects the previously active tab instead. The indicator animates to that center over 220 ms with ease-out cubic. After the X animation finishes, `scheduleOnRN` invokes `setActiveTab` on the React Native runtime. `NavigationShell` maps that label to a route and calls `router.replace`; merely passing an icon has not committed a selection.
9. Pressing a different tab animates its highlight to that tab's measured center over 220 ms with `Easing.out(Easing.cubic)`. The route replacement runs when the X animation completes. Pressing the already-active tab does nothing.

The gesture detector covers the blur bar, not only the highlight. Thus a horizontal pan that starts on the bar can move the highlight. The indicator has `pointerEvents="none"`; press callbacks remain on the tab buttons. There is no pan detector around screen content and there is no neighboring-screen overlay.

## Tween and Transition Behavior

### NavBar

- **Entrance:** none; the NavBar remains visible when tab routes change.
- **Scan background:** the blue gradient stays mounted underneath all states. A solid `#003870` layer is visible while Scan is pressed. The centered contact fill covers it while Scan is active or the indicator overlaps Scan, then clears when another tab is selected.
- **Icon overlap:** Stations, Sessions, Inbox, and Account use circular clipping masks centered on the indicator. Their base icons are always gray; a white copy appears only inside the mask, including at rest when centered on the selected tab. Scan uses the same mask with a fixed 40px window, no icon growth, and a 1.7 stroke; it also turns white while pressed. Passing over an icon does not update the route or committed active tab; only release or tap commits a selection.
- **Scan contact:** the contact range is based on the measured Scan center, the Scan radius, and the indicator radius. Progress drives both the indicator's diameter and its vertical alignment with the Scan button. Release or tap settles to full Scan scale and fill when Scan is selected, otherwise to standard scale and no fill. The indicator remains centered by animating its bounds rather than scaling a translated view around an unintended origin.
- **Drag trail:** two translucent circles trail the indicator opposite the last horizontal movement direction while the pan is active. They fade out when the gesture ends.
- **Active-tab synchronization:** the root `NavigationShell` derives the active tab from the current route. Route changes set the highlight position, scale, and Scan fill directly, without easing.
- **Drag release:** the indicator settles at the nearest tab center over 220 ms with ease-out cubic. Route replacement is scheduled after the X animation completes.
- **Tab press:** the indicator animates to the pressed tab over 220 ms with `Easing.out(Easing.cubic)`. Route replacement is scheduled after the X animation completes.
- **Route change:** `router.replace` changes the active Expo Router route. The Stack is configured with `animation: 'none'`, so the screen itself does not slide or animate between tab routes. The persistent NavBar synchronizes its position and Scan scale/fill to the active route.
- **Tap:** pressing a different tab animates the highlight to its measured center and then calls `setActiveTab`. Tapping the already-active tab does not navigate.

#### Drag grow

During a drag, each non-Scan tab's icon container and label grow together based on horizontal distance from the indicator. For these tabs, `progress = clamp(1 - abs(indicatorX - center.x) / growRange, 0, 1)`, where `growRange = indicatorSize * GROW_RANGE_FACTOR`. The scale is `1 + (GROW_MAX - 1) * progress * growMix`, with `GROW_MAX = 1.25` and `GROW_RANGE_FACTOR = 1.5`. The Scan label also grows using the same scale formula, but Scan's icon and gradient are excluded. Its `scanLabelGrowRange` currently matches the Scan contact range (`scanTabRadius + indicatorSize / 2`); a TODO in code marks where to switch it to the shared `growRange`. The shared `growMix` animates to 1 on activation and back to 0 on deactivation over `SETTLE_MS` (220 ms), so all labels and icons return to scale 1 at rest and the nearest tab is largest during the drag.

The wrapper's transform origin is the icon center. The overlap mask compensates for that scaling: for wrapper scale `s`, it uses `localDiameter = diameter / s`, `localLeft = half + (indicatorX - center.x) / s - localDiameter / 2`, and `localTop = half + (indicatorY - center.y) / s - localDiameter / 2`; the white icon copy offsets by `-localLeft` and `-localTop` to remain aligned.

These are timing-based tweens: `withTiming` interpolates a shared value over a set duration using an easing curve. Ease-out cubic progresses quickly at first and decelerates near the destination. The drag itself is direct manipulation: each pan update writes the translated X position, then a timing tween takes over on release.

### Animation Lab

The standalone `/animation-lab` screen demonstrates a separate draggable marker:

- `progress` is a shared value clamped from 0 to 1; `travelDistance` comes from the preview surface's `onLayout` width.
- Pan updates derive `progress` from the saved starting progress plus horizontal translation divided by travel distance.
- Release chooses the start value if canceled; otherwise it chooses an endpoint by velocity (`> 500` selects 1, `< -500` selects 0), or by the halfway point when slower.
- `withTiming(destination, { duration, easing })` settles the marker. The controls choose 300, 600, or 1000 ms, and the selected curve: linear, ease-in quad, ease-out cubic, in-out quad, or bounce.
- `useAnimatedStyle` maps progress to opacity, color, horizontal translation, scale, and rotation. The reset button cancels any current animation and sets progress to 0.

The lab's `GestureDetector` wraps only the preview interaction. Its screen also contains a `GestureHandlerRootView`; the application root already provides one, so this inner root is redundant in the current route tree.

## Implementation Notes

- Responsive dimensions come from `useResponsiveUnit`. Values are computed in React/JavaScript before they are passed to styles or worklets; Reanimated styles and gesture callbacks do not call the `unit` JavaScript function on the UI runtime.
- Gesture callbacks and animated styles use Reanimated shared values for frame-by-frame position. Gesture and press route callbacks cross to the React Native runtime with `scheduleOnRN` after the settle animation completes. Route changes synchronize the persistent highlight directly rather than starting a second timing animation.
- `cancelAnimation` prevents an earlier timing animation from competing with a new drag.
- `isDragging` gates the transient icon masks and drag echoes. It changes on the gesture runtime; reading it from a normal React render log is not a live subscription and does not itself cause another render. Log inside the gesture callback to inspect its current value.
- `scanContactProgress` is a normalized shared value (0–1) derived from horizontal distance to Scan. It drives the centered solid overlay, indicator size, and Y alignment. `indicatorScale` reflects that size change; `dragDirection` positions the two echoes behind the movement. `IconWithOverlapMask` keeps each vector icon aligned under a circular moving clip.
- `tabCenters` is React state because `onLayout` runs on the React Native runtime. The gesture uses this measured data to clamp and choose its destination.
- `navigationTabs` is the shared source for tab labels, routes, and icons. `NavigationShell` passes it into `NavBar`, which finds Scan by label rather than assuming it occupies a fixed index.

## Recommendations and Trade-offs

### Recommendations

- Keep values called inside `useAnimatedStyle` and gesture worklets limited to shared values and serializable data. Compute ordinary JavaScript helper results, such as responsive dimensions, before entering a worklet.
- Keep `navigationTabs` as the single source of truth when adding, removing, or rearranging tabs..
- Test drag boundaries, canceled gestures, quick flicks, taps, and orientation/size changes on device. Layout measurements determine the snap destinations.
- If dragging should begin only on the highlight rather than anywhere on the blur bar, give the indicator an explicit gesture hit target. Its current `pointerEvents="none"` intentionally avoids intercepting tab presses.
- Keep the root `GestureHandlerRootView`; remove the nested one from the animation lab if that route is expected to remain under the root layout.

### Advantages

- The indicator follows the finger directly, then eases to a real measured tab center.
- The tab buttons stay in their existing positions and preserve their current sizes, spacing, and colors.
- `router.replace` keeps tab selection as route navigation without adding a growing back-stack history for each tab change.
- Animation and gesture frame updates use Reanimated shared values, avoiding React re-renders for every movement frame.
- Route screens reuse content-only `TabScreen` containers, while the single root `NavigationShell` owns navigation behavior.

### Limitations

- The pan recognizer is attached to the full blur bar, so horizontal drags can begin over labels or icons, not just over the highlight.
- Tab centers are measured at runtime. Until all five are measured, the indicator is hidden and pan updates do not move it.
- A route replacement occurs only after the release animation completes; the selection indicator and the screen therefore do not transition together.
- The icon mask is composed from a clipped duplicate of each vector icon rather than a platform-native SVG mask; clipping and stroke alignment should be checked on iOS, Android, and web.
- The drag trail is a lightweight visual echo rather than physical motion blur. Its fixed spacing and opacity may need visual tuning on devices with different screen densities.
- When Scan is already the committed route, its indicator remains at Scan size; the contact fill follows the indicator while dragging and settles according to the selected tab.
- The sample Sessions, Scan, Inbox, and Account routes currently render title-only content by design.
- The animation lab's velocity and halfway thresholds are fixed values; different interaction needs may require tuning them.

### Comments

- The route diagram shows the active route's React element hierarchy, not native platform views or all routes mounted simultaneously.
- The NavBar pan moves the highlight and drives transient icon/Scan visuals. Route-level `TabScreen` containers do not attach a pan gesture to screen content or render a drag overlay.
- The `/animation-lab` gesture is a separate preview interaction; it does not participate in tab navigation.