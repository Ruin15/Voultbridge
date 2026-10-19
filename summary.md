# NativeWind design classes

The main screen in `src/app/index.tsx` uses NativeWind utility classes for typography and visual colors. It fills the available viewport; layout-critical sizing, flex direction, alignment, clipping, and absolute positioning are native `style` props so the map layer, header, and bottom navigation render consistently on device. Values derived from screen dimensions also remain in `style` props.

## Native layout

Critical layout properties are set with React Native styles: flex sizing and row direction, centered alignment, absolute positioning, map clipping, and full-frame map bounds. Scale-based coordinates are calculated from the current screen dimensions.

## Typography and state

| Class | Purpose |
| --- | --- |
| `text-center` | Center station markers and navigation labels |
| `font-bold`, `font-semibold`, `font-medium` | Set label and control emphasis |
| `uppercase` | Capitalize navigation labels |
| `leading-[10px]` | Preserve compact navigation label line-height |
| `tracking-[1px]` | Add spacing to the wallet balance |
| `font-[sans-serif-condensed]` | Use the condensed system font for compact labels |
| `font-[Poppins_600SemiBold]` | Use Poppins on the vehicle name after the font loads |
| `text-white`, `text-[#323a3f]`, `text-[#d4183d]` | Apply marker, navigation, and wallet text colors |
| `text-[rgba(50,58,63,0.5)]` | Mute inactive navigation labels |

## Surfaces and colors

| Class | Purpose |
| --- | --- |
| `border` | Apply the phone-frame and vehicle-selector outlines |
| `border-[rgba(50,58,63,0.08)]` | Set the vehicle-selector border color |
| `bg-[#f5f5f5]` | Set the full-screen map background |
| `bg-[rgba(255,255,255,0.3)]` | Set the translucent vehicle-selector background |

## Runtime styles

`style` props are retained for values calculated from the current screen scale, including map geometry, marker positions, control dimensions, spacing, and font sizes. Expo `BlurView` and `LinearGradient` styles also remain inline because they are third-party components and carry gradient/blur-specific presentation. The selected station's text shadow is likewise supplied inline.
