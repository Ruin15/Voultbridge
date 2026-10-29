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

The `Animated.View` is the NavBar's positioned wrapper. It has no entrance animation. The gesture detector wraps only the blur bar. Inside the blur bar, the indicator and tab buttons are siblings; the indicator is absolutely positioned and has `pointerEvents="none"`, so it follows the gesture without blocking button presses.

```mermaid
flowchart TD
  NavigationShell[NavigationShell]
  NavigationShell --> NavBar[Persistent NavBar]
  NavBar --> Wrapper[Animated.View<br/>absolute bottom wrapper, no entrance]
  Wrapper --> Detector[GestureDetector<br/>NavBar pan]
  Detector --> Blur[BlurView<br/>bar surface and layout]

  Blur --> Indicator[Animated.View<br/>selected highlight, pointerEvents none]
  Indicator --> IndicatorStyle[useAnimatedStyle<br/>opacity and translateX/translateY]
  IndicatorStyle --> PositionX[Shared value: positionX]
  IndicatorStyle --> PositionY[Shared value: positionY]

  Blur --> Stations[Pressable: Stations]
  Blur --> Sessions[Pressable: Sessions]
  Blur --> Scan[Pressable: Scan]
  Blur --> Inbox[Pressable: Inbox]
  Blur --> Account[Pressable: Account]
  Stations --> StationIcon[View + IconImage]
  Sessions --> SessionIcon[View + IconImage]
  Scan --> ScanBackground{Route active or pressed?}
  ScanBackground -->|Yes| ScanSolid[Solid #003870]
  ScanBackground -->|No| ScanGradient[LinearGradient]
  ScanSolid --> ScanIcon[IconImage]
  ScanGradient --> ScanIcon
  Inbox --> InboxIcon[View + IconImage]
  Account --> AccountIcon[View + IconImage]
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

The dotted connections are data/control flow, not parent-child render relationships. `tabCenters` stores each tab's measured center from its `onLayout` callback. The animated indicator is a shared highlight behind the selected icon; it does not wrap or move the tab buttons themselves.

## NavBar Gesture Flow

1. Each `Pressable` measures its center during layout. The indicator stays hidden until all five centers have been recorded.
2. `NavigationShell` derives `activeTab` from `usePathname`. If the route changes independently (such as a deep link), the NavBar sets the highlight directly to the measured center without a timing animation.
3. The pan gesture is attached to the NavBar `BlurView`. Horizontal movement beyond 6 points activates it; vertical movement beyond 16 points before activation fails the gesture.
4. On activation, the current indicator animation is canceled and the starting X position is saved.
5. On update, the indicator X position follows the finger's translation and is clamped between the first and last tab centers. The tab row itself does not move.
6. On release, the nearest measured center is selected by horizontal distance. A canceled gesture selects the previously active tab instead.
7. The indicator animates to that center over 220 ms with ease-out cubic. After the X animation finishes, `scheduleOnRN` invokes `setActiveTab` on the React Native runtime. `NavigationShell` maps that label to a route and calls `router.replace`. The NavBar remains mounted; the route update sets its highlight to the same center without replaying an easing animation.
8. Pressing a different tab animates its highlight to that tab's measured center over 220 ms with `Easing.out(Easing.cubic)`. The route replacement runs when the X animation completes. Pressing the already-active tab does nothing.

The gesture detector covers the blur bar, not only the highlight. Thus a horizontal pan that starts on the bar can move the highlight. The indicator has `pointerEvents="none"`; press callbacks remain on the tab buttons. There is no pan detector around screen content and there is no neighboring-screen overlay.

## Tween and Transition Behavior

### NavBar

- **Entrance:** none; the NavBar remains visible when tab routes change.
- **Scan background:** the Scan control uses solid `#003870` while pressed or when the Scan route is active; otherwise it shows the blue gradient.
- **Active-tab synchronization:** the root `NavigationShell` derives the active tab from the current route. Route changes set the highlight position directly, without easing.
- **Drag release:** the indicator settles at the nearest tab center over 220 ms with ease-out cubic. Route replacement is scheduled after the X animation completes.
- **Tab press:** the indicator animates to the pressed tab over 220 ms with `Easing.out(Easing.cubic)`. Route replacement is scheduled after the X animation completes.
- **Route change:** `router.replace` changes the active Expo Router route. The Stack is configured with `animation: 'none'`, so the screen itself does not slide or animate between tab routes. The persistent NavBar and its shared position values are not reset.
- **Tap:** pressing a different tab animates the highlight to its measured center and then calls `setActiveTab`. Tapping the already-active tab does not navigate.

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

- Responsive dimensions come from `useResponsiveUnit`. Values are computed in React/JavaScript before they are passed to styles or worklets. In particular, the indicator offset is precomputed as a number; the Reanimated style must not call the `unit` JavaScript function on the UI runtime.
- Gesture callbacks and animated styles use Reanimated shared values for frame-by-frame position. Gesture and press route callbacks cross to the React Native runtime with `scheduleOnRN` after the settle animation completes. Route changes synchronize the persistent highlight directly rather than starting a second timing animation.
- `cancelAnimation` prevents an earlier timing animation from competing with a new drag.
- `tabCenters` is React state because `onLayout` runs on the React Native runtime. The gesture uses this measured data to clamp and choose its destination.
- Tab order is defined in both `NavigationShell` (label-to-route mapping) and `NavBar` (label-to-icon mapping). Keep both arrays in the same order if tabs are added, removed, or rearranged.

## Recommendations and Trade-offs

### Recommendations

- Keep values called inside `useAnimatedStyle` and gesture worklets limited to shared values and serializable data. Compute ordinary JavaScript helper results, such as responsive dimensions, before entering a worklet.
- Keep the label order in `NavigationShell` and `NavBar` synchronized; preferably extract one shared tab definition if the list grows or changes frequently.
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
- The active tab definition is duplicated across NavBar and NavigationShell; mismatched order or labels can cause the highlight and route mapping to disagree.
- Tab centers are measured at runtime. Until all five are measured, the indicator is hidden and pan updates do not move it.
- A route replacement occurs only after the release animation completes; the selection indicator and the screen therefore do not transition together.
- The sample Sessions, Scan, Inbox, and Account routes currently render title-only content by design.
- The animation lab's velocity and halfway thresholds are fixed values; different interaction needs may require tuning them.

### Comments

- The route diagram shows the active route's React element hierarchy, not native platform views or all routes mounted simultaneously.
- The NavBar pan changes only the highlight position. Route-level `TabScreen` containers do not attach a pan gesture to screen content and do not render a drag overlay.
- The `/animation-lab` gesture is a separate preview interaction; it does not participate in tab navigation.