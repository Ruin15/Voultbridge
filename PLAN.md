# PLAN: Vehicle Select Reanimation (SelectVehicle + VehicleContent)

Status: DRAFT for approval. Follow `AGENTS.md` at all times. One task per prompt (see `COPILOT_PROMPTS.md`).

## 1. Goal
Animate the vehicle dropdown: tap glow on the trigger, paper-unfold entrance, responsive width, 3-5 slot height, tracing check, bold active label, selected-first ordering, scroll-aware `AddVehicle`, and slide-in rows on scroll. The tap glow and the scroll view must be **universal** (reusable by any button or list).

## 2. Decisions already made
| Topic | Decision |
|---|---|
| Animation library | `react-native-reanimated`, ALREADY INSTALLED (owner confirmed). P0 only reads the version and API names |
| Installed (owner confirmed) | `react-native-reanimated`, `lucide-react-native`, `react-native-svg`. Nothing else may be installed |
| Glow origin | From the tap point, clipped inside the button |
| Reorder timing | Instant on tap (selected vehicle goes to index 0) |
| Slot limits | MIN 3, MAX 5 slots, `AddVehicle` counts as a slot |
| Overflow | Panel height is fixed at `visibleSlots x rowHeight`, never grows while scrolling |

## 3. Constraints from AGENTS.md (and how this plan respects them)
- **Icons: lucide only, no custom SVG.** So the tracing check is the lucide `Check` revealed left-to-right by an animated clipping mask (width animates 0 to icon size). No `strokeDashoffset`, no custom `Path`.
- **`react-native-svg` only as lucide's dependency.** So the glow is built from plain `View` circles (a few concentric translucent layers for a soft edge), not an SVG `RadialGradient`. If the soft edge looks too hard, ask the owner before using SVG.
- **NO INSTALLS, EVER, WITHOUT THE OWNER'S PERMISSION.** The app runs on the owner's physical phone, and a new native dependency can cause a dependency error. The agent must never run `npx expo install`, `npm/yarn/bun add`, or edit dependency lists. If ANY package seems missing or needed, the agent must **STOP the session immediately**, name the package and why, and wait. Do not work around it by installing, by adding a polyfill, or by switching to another library. `expo-haptics` is NOT assumed and is out of scope.
- **Structure:** one component per file in a PascalCase folder with `index.ts`; hooks in `hooks/`, helpers in `helpers/` (worklet functions need `'worklet'`), types in `types/<feature>.types.ts`, constants in `constants/<feature>.constants.ts`.
- **Soft limit 150 lines per file;** propose a split above about 200.
- **Shared values:** use `.get()` / `.set()`. No React state for per-frame values.
- **No magic numbers or repeated colors:** use constants. Layout numbers come from `unit(...)` or measurement.
- **`components/ui/**` is ignored by `tsc` and ESLint.** Universal components go there, so the agent must be extra careful: tsc and lint will NOT catch mistakes in those files. Do not change ignore config. Verify those files manually (read-through plus running the app).
- Do not rename or move existing folders. New files sit beside existing ones.

## 4. File map
Universal (root `components/ui/`, ignored by tsc/lint):
```
components/ui/
  PressGlow/
    PressGlow.tsx            drop-in Pressable with tap glow
    index.ts
    components/GlowLayers.tsx
    hooks/usePressGlow.ts    press-in position, animation, reset
    constants/pressGlow.constants.ts
    types/pressGlow.types.ts
  AnimatedScrollView/
    AnimatedScrollView.tsx   Animated.ScrollView exposing scrollY
    index.ts
    hooks/useScrollItemEntrance.ts
    helpers/entranceProgress.ts   ('worklet')
    constants/..., types/...
```
Feature (beside the existing `SelectVehicle.tsx`):
```
<SelectVehicle>/
  components/ VehicleContent (edit), VehicleRow, AnimatedCheck, AddVehicle (edit)
  hooks/     useVehicleMenuMetrics, useVehicleMenuMotion
  helpers/   sortVehicles
  constants/ vehicleMenu.constants.ts
  types/     vehicleMenu.types.ts
```

## 5. Behavior spec

### 5.1 PressGlow (universal)
- API: `<PressGlow glowColor? glowDuration? disabled? {...PressableProps}>`. It forwards all Pressable props and still calls the caller's `onPressIn`.
- Renders a Pressable with `overflow: 'hidden'` (the caller supplies `borderRadius` via style) plus an absolute-fill `pointerEvents="none"` overlay placed AFTER children (so it draws above a `BlurView`).
- Tap position: use `pageX/pageY` minus the container's measured window position. `locationX/Y` can be relative to a child element on Android, so do not rely on it. Verify on device.
- Glow diameter is a ratio of the measured container width (`onLayout`), never a fixed number.
- On press-in: reset, set origin, animate scale 0 to 1 and opacity 1 to 0 (about 500-600 ms, ease-out), driven by shared values.
- Default color comes from a constant (brand blue `#0178cf`).

### 5.2 AnimatedScrollView (universal)
- Wraps Reanimated's animated ScrollView, forwards ref and all ScrollView props.
- Writes scroll offset into a `scrollY` shared value (own it internally, or accept one via prop). Throttle 16.
- `useScrollItemEntrance({ scrollY, index, itemHeight, viewportHeight })` returns an animated style: `translateX` from a negative ratio to 0 (left to right) plus opacity, driven by the item's position vs the viewport bottom. Scroll-driven, so it reverses when scrolling back.
- Before using any Reanimated scroll API (`useAnimatedScrollHandler`, `useScrollOffset`/`useScrollViewOffset`), check the INSTALLED version's types. Names changed between versions. Do not guess.

### 5.3 Menu metrics (`useVehicleMenuMetrics`)
- `visibleSlots = clamp(vehicles.length + 1, MIN_SLOTS, MAX_SLOTS)`.
- `rowHeight` is measured from the first rendered row. `AddVehicle` uses the same row height so slots are equal.
- `panelHeight = visibleSlots x rowHeight`.
- Width: `panelWidth = windowWidth - 2 x gutter` (gutter = the same screen padding token the header uses), with a ratio-based cap for tablets. `panelLeft = gutter - triggerX`, with `triggerX` from `measureInWindow`. This replaces `unit(-58)` and `unit(320)`.
- Compute values on the JS side and pass numbers into worklets. `unit` is not a worklet.

### 5.4 Unfold entrance (`useVehicleMenuMotion`)
- Separate `isOpen` (target) from `isMounted` (unmount only after the close animation ends, via `runOnJS`). Today `isOpen ? <VehicleContent/> : null` cannot animate out.
- One `progress` shared value drives: perspective plus `rotateX` (about -90deg to 0) from the top edge, `scaleX` from the trigger/panel ratio to 1, small `translateY`, opacity, background glass-to-white, and `borderRadius` pill-to-card.
- Spring with a tiny overshoot to open; close is about 60% as long. Interruptible.
- Shadow on an outer wrapper, `overflow: 'hidden'` on an inner view, so the shadow is not clipped.
- Chevron rotation also reads `progress`.
- Android fallback if `rotateX` plus clipping flickers: `scaleY` plus `translateY`.

### 5.5 Rows, check, label, ordering
- `sortVehicles(vehicles, selectedId)`: selected first, rest keep original order, pure function. Applied instantly on select.
- Active label: `Poppins_700Bold` and `#003870`; inactive `Poppins_500Medium`. Register both fonts in `src/app/index.tsx` (currently only 400 and 600 are registered).
- `AnimatedCheck`: lucide `Check` inside an `overflow: 'hidden'` view whose width animates 0 to icon size (about 300-400 ms) plus a tiny scale pop. Traces only on fresh activation; on later opens it is already drawn.
- After the check finishes, close the panel. Tapping the already-active vehicle just closes.

### 5.6 Slot list and AddVehicle
- List height is fixed at `panelHeight`. `AddVehicle` is an absolute overlay on the last slot (opaque background).
- `scrollY` near 0: Add visible and tappable. `scrollY` above about half a `rowHeight`: Add fades and slides down, `pointerEvents` none, and the 5th vehicle shows in that slot. Back at the top, Add returns.
- `scrollEnabled` only when there are more than 4 vehicles.
- Edge case, exactly 5 vehicles: max scroll is 0, so row 5 stays hidden under Add. Fix: one row of end padding in that case only.
- Edge case, 0-1 vehicles: the 3-slot minimum leaves empty space. Default: keep Add pinned to the bottom slot (owner to confirm).

## 6. Expected outcome
Smooth UI-thread animations, no hardcoded sizes, menu always 3-5 slots at any screen size, selection clear from reorder plus bold label plus traced check, and two reusable universal components.

## 7. Phases
| Phase | Prompts | Result |
|---|---|---|
| A. Foundation | P0-P3 | Audit, constants, types, `sortVehicles` |
| B. Universal | P4-P6 | `PressGlow`, glow on trigger, `AnimatedScrollView` |
| C. Menu | P7-P12 | Metrics, motion hook, responsive width, unfold, rows, ordering, check |
| D. Scroll and polish | P13-P15 | Slot list with Add overlay, slide-in rows, final QA |

Do P0 first and stop for review. Do not skip ahead.

## 8. Risks
- `components/ui/**` gets no tsc/lint safety net: review by hand.
- `rotateX` plus `overflow: 'hidden'` can flicker on some Android devices.
- Blur plus animated parents is costly on Android: keep the panel itself white, not blurred.
- Font weight change can shift text width: fine here because the panel closes after selecting.

## 9. Definition of done
- All P0-P15 done, one at a time, each with `tsc` and `expo lint` reported (no new errors, baseline not increased).
- Manual checklist passes: glow from tap point, unfold open/close, 2/4/5/6 vehicles, scroll hides/shows Add, 5-vehicle edge case, small and large screens, reduce-motion on.