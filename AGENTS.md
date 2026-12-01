This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Fonts
[ ] Primary font: BraveEightyoneRegular (Brave81). Use it to display the brand.
[ ] Secondary font: Poppins_400Regular and Poppins_600SemiBold.
[ ] Before choosing a font for any component or text, check the design through the Figma MCP server. Do not assume where Brave81 applies. If the Figma MCP server is unavailable or the design is unclear, ask me first.
[ ] Access fonts through the global font context and its role-specific classes. Read the existing code first; do not invent context, hook, or class names.
[ ] Load fonts with expo-font (useFonts), using @expo-google-fonts/poppins for Poppins. Use system text while fonts are loading.
[ ] Check text fit and button hit areas at the target screen sizes.

Native projects should embed fonts using the expo-font config plugin when appropriate. This does not override the rule against editing app.json unless requested.

- Brave81 file: `assets/fonts/BraveEightyoneRegular.ttf`. If it is missing, stop and ask me. Do not download or substitute another font.
- Use font family constants through the global font context. No hard-coded `fontFamily` strings in components.
- Check each text layer's font in the Figma MCP server before styling it.
- Do not add `fontWeight` or `fontStyle` to Brave81 text; only the Regular file is provided.
- After implementing, list each text element, its Figma font, and the font used in code. Report any mismatch.
- Verify on a device or emulator. If you cannot, say so and give me a checklist.

### Icons
- Use `lucide-react-native` for all icons.
- Do not create or use custom SVG icons unless I ask for them.
- `react-native-svg` is allowed only as the dependency of lucide.
- If lucide has no matching icon, ask me first.

### Do Not Guess
- Ask me first (pamangkot anay) if the request is unclear. Do not tantya (guess).
- Do not invent packages, functions, props, or API endpoints. If you are not sure it exists, say "I am not sure."
- Check `package.json` before using a library. Do not add a new dependency without asking me.
- Read the existing code first. Follow the patterns already in the project.
- Do not use the VoltBridge charger/payment details unless I gave them. If something is unknown (OCPP, payment provider, reservation rules), say it is unknown.
- Change only what I asked for. Do not rewrite other files.
- Before big changes, show me your plan first.
- When you finish, tell me which files you changed.

## Project Rules

### Structure
- [ ] Components: one per file, in a PascalCase folder matching the component and file name (for example, `Button/Button.tsx`); add an `index.ts` that re-exports it. Feature child components belong in `<Feature>/components/`.
- [ ] Hooks: camelCase names starting with `use`, in `<Feature>/hooks/`.
- [ ] Helpers: pure functions, math, and formatting go in camelCase files in `<Feature>/helpers/`. Functions called inside worklets must include the `'worklet'` directive.
- [ ] Types go in `<Feature>/types/<feature>.types.ts`; constants go in `<Feature>/constants/<feature>.constants.ts`. Only truly shared items belong in `src/types` or `src/constants`.
- [ ] Contexts go in `src/context/<Name>Context/` with provider, hook, and types; never put them inside a screen or shell file.
- [ ] `index.ts` files re-export only that folder's public items; do not create giant barrel files.
- [ ] Use PascalCase folders for new components. Do not rename existing folders unless the task requires it.
- [ ] Shared hooks (used by more than one feature) go in `src/hooks/<useName>.ts`. Hooks used by only one feature stay in `<Feature>/hooks/`. When a feature hook becomes shared, move it to `src/hooks/` and update every import in the same task.

### Size and cleanliness
- [ ] Keep files to a soft limit of 150 lines. If a file exceeds about 200 lines, propose a split before adding more.
- [ ] Do not add `console.log`; leave none in committed code.
- [ ] Use constants instead of repeating magic numbers or colors.
- [ ] Prefer `.get()` and `.set()` on shared values, as in the rest of the codebase. Do not use React state for per-frame values.

### Workflow
- [ ] A prompt may contain several tasks. Do them one at a time, in the order given. Finish and verify the current task completely before starting the next one. Do not start the next task while the current one has errors, failing checks, or unverified behavior.
- [ ] ==After each task, test it before moving on: run timeout 180 npx tsc -p tsconfig.check.json and npx expo lint, and confirm the error count did not rise above the baseline. If the project has an automated test setup, run the tests for the files you changed, and add or update tests for new logic (helpers and hooks). If there is no test setup, do not add one; instead check the behavior by reading the code paths and list a manual device checklist for what you could not verify.==
- [ ] If a check fails because of your changes, stop and report the error. Do not continue to the next task, and do not hide, skip, or silence the error.
- [ ] Do not refactor unrelated files or rename/move files outside the current task.
- [ ] After the last task, give one report: what each task changed, the result of each check, anything you could not verify, and every file you changed.
- [ ] Do not add dependencies or edit `app.json` unless requested.
- [ ] Refactors must preserve behavior; do not add features.
- [ ] After every task, run `timeout 180 npx tsc -p tsconfig.check.json` and `npx expo lint`. Report errors caused by your changes and stop if any occur.
- [ ] Type-check with `timeout 180 npx tsc -p tsconfig.check.json`; report only errors from files you changed; never wait longer than 3 minutes.
- [ ] If TypeScript errors exist beforehand, record the baseline count and ensure it does not increase.
- [ ] `npx expo lint` intentionally skips the root `components` folder. Do not fix, configure, or un-ignore it; do not touch `node_modules`, ESLint config, or `dist`.

### StationCard Feature (Figma-driven work)
- Figma is the source of truth for the VISUAL design only (colors, spacing, typography, layout). Code structure still follows the Structure rules above.
- Never edit AGENTS.md. If it conflicts with a task, stop and ask me.
- Station counts: the card and the pin show the same value (free slots / total slots), produced only by helpers. No hard-coded counts, prices, distances, or fees in components.
- ChargerStatusBadge has exactly four pill tones: blue (all free), green (some free), gray (none free or offline), red (maintenance). Tone logic lives in helpers, not in the component.
- DIRECTIONS opens a confirmation first; Continue opens Google Maps at the station coordinate.
- Start Charging is disabled when no slot is free or the station is under maintenance.