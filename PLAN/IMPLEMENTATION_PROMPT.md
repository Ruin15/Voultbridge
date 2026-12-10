# IMPLEMENTATION_PROMPT.md

Copy everything below into the agent. Keep this file in the `PLAN` folder.

---

You are implementing the VoltBridge station plans, one stage at a time. After each stage you stop and wait for my **Proceed**, so I can check the changes and commit.

## 1. Read first

1. Read `AGENTS.md` fully. It is updated, and it wins over every plan file. Do not edit it.
2. Read these plans fully before changing anything. If one is missing, stop and ask.
   - `PLAN/STATION_PLAN.md`
   - `PLAN/STATION_CAROUSEL_PLAN.md`
   - `PLAN/MY_LOCATION_PLAN.md`
   - `PLAN/REACT_NATIVE_MAPS_PLAN.md` (the map is `react-native-maps`, not Mapbox. If a plan still mentions Mapbox, this plan wins.)
   - `PLAN/STATION_CARD_DRAG_PLAN.md`
3. Do not edit the plan files. If a plan has an error or conflicts with `AGENTS.md`, follow `AGENTS.md` and tell me in the stage report.
4. Before writing code that uses an Expo, EAS, or React Native API, read the docs for the installed SDK (`expo` is ~58, so `https://docs.expo.dev/versions/v58.0.0/`) and `https://docs.expo.dev/llms.txt`. Do not answer from memory.
5. For a package, read its own current docs before using it (for example, the `react-native-reanimated-carousel` v5 migration guide and the `react-native-maps` docs).

## 2. Stages

Do the stages in this order. Do not skip, reorder, or merge them.

| Stage | Work | Plan file and section |
| --- | --- | --- |
| 1A | Share code between StationCard and StationDetails | `STATION_PLAN.md`, Phase 1 |
| 1B | Interaction and UI improvements, sections 2.1 to 2.8 in order | `STATION_PLAN.md`, Phase 2 |
| 2 | Install the dependencies | `STATION_CAROUSEL_PLAN.md`, Part 1 |
| 3 | Pulse animation of the location button (done. Stage 5 moves it to the user indicator) | `MY_LOCATION_PLAN.md`, Part 1 |
| 4 | Replaced. I changed the map to `react-native-maps` myself. Do not build Mapbox. | Checked in `REACT_NATIVE_MAPS_PLAN.md`, Step A |
| 5 | Map check, sample stations, location flow, user indicator with the pulse, and the `myLocationBtn` camera function | `REACT_NATIVE_MAPS_PLAN.md`, Steps A to D, and `MY_LOCATION_PLAN.md`, Part 2 |
| 6 | Swipe between nearby stations, including closing the carousel | `STATION_CAROUSEL_PLAN.md`, Part 4 (updated for `react-native-maps`) |
| 7 | Exit fix and card drag | `STATION_CARD_DRAG_PLAN.md`, Parts 1 to 3 |

- **Resume point: Stage 5.** Stages 1A to 3 are done, and Stage 4 was replaced by me. If the code does not match this, tell me before you start. For a new run, start with Stage 1A.
- Work on one stage at a time. Inside a stage, do the tasks one at a time in the plan's order, and finish and check each before the next.
- Do only what the current stage says. Do not start the next stage, even a small piece, before I say **Proceed**.
- The plan files are the approved plan. After **Proceed**, post a short list of the files you will create or change, then begin. Do not wait for another approval.

## 3. Stop and wait after every stage

When a stage is done and its checks pass:

1. Give the stage report (section 7).
2. End with: `Stage <number> is done. Waiting for your Proceed.`
3. Stop. Make no more changes or tool calls until I answer.

Rules for waiting:

- Only a message that says **Proceed** starts the next stage. If my message is unclear, ask.
- If I ask for a change instead, make only that change, run the checks again, give a short report, and wait again.
- Continue in this same session after **Proceed**. Do not ask me to start a new session.
- Do not run `git commit`, `git push`, `git stash`, `git reset`, or create branches. Leave all changes uncommitted. I will review and commit them.
- If you are blocked by something only I can give (a missing file, a decision), stop, ask, and wait. Do not guess or skip the part.

## 4. Permissions and limits

- **Dependencies:** I give permission to install the dependencies the plans require, which are `react-native-reanimated-carousel` and `expo-location`. `react-native-maps` is already installed by me. Do not install `@rnmapbox/maps`, and remove it if it is still in the project. Use `npx expo install <package>` (use `bunx` if `bun.lock` exists), and check your available skills first, as `AGENTS.md` says. Do not use `--force` or `--legacy-peer-deps`, and do not change the versions of existing dependencies. If a package is not compatible, stop and report. For a dependency the plans do not name, tell me the name and why, and do not add it without my answer.
- **`app.json`:** I give permission to edit it for anything the plans need, such as config plugins and the location permission text. Edit only what is needed, and list every change in the report.
- **Native folders:** if `ios/` and `android/` do not exist, never create or edit them by hand.
- **GlueStack components** (`Skeleton`, `Spinner`, `Toast`): add them with the GlueStack CLI as `STATION_PLAN.md` says. If the CLI wants to install a new npm package, stop and ask.
- **Secrets and privacy:** Mapbox is no longer used. Do not delete `token.env`, do not print it, and keep it ignored by git. Never print, log, save, or send the user's coordinates. Keep them in memory only.
- **Scope:** change only what the current stage asks. Do not refactor unrelated files, or rename or move files outside the stage.
- **Do not invent** packages, props, functions, API endpoints, or charger, OCPP, or payment details. If you are not sure something exists, say "I am not sure." For `startCharging`, use the project's existing service layer if there is one. If there is none, write a clearly marked stub I can connect, and say so in the report.

## 5. AGENTS.md rules to apply (they win over the plans)

- **Structure:** components go in a PascalCase folder with the same file name and an `index.ts`, for example `LocationPulse/LocationPulse.tsx`. Hooks go in `<Feature>/hooks/` (shared by more than one feature: `src/hooks/`). Helpers go in `<Feature>/helpers/`. Types and constants go in `<Feature>/types/<feature>.types.ts` and `<Feature>/constants/<feature>.constants.ts`. The folder layouts in the plans are suggestions. Where they differ, follow `AGENTS.md`.
- **File size:** aim for 150 lines or fewer, as the plans say. The `AGENTS.md` limit is soft at 150 to 200. If a file would go over about 200 lines, propose a split before adding more.
- **Animation:** use `.get()` and `.set()` on shared values. Do not use React state for per-frame values. Helpers called in worklets must have the `'worklet'` directive.
- **Fonts:** get fonts through the global font context and its role classes. Read the existing code first and do not invent names. No hard-coded `fontFamily`. Check each text layer in the Figma MCP server before styling it. If Figma is unavailable or unclear, ask me. Figma file: https://www.figma.com/design/ls8C0jBFDUDR9rQSeljAdK/VoltBridge-updated?node-id=3412-17288
- **Icons:** use `lucide-react-native` only. Check that each icon the plans suggest exists in the installed version. If there is no match, ask me.
- **No `console.log`** in committed code. Use constants instead of magic numbers and colors.
- **Directions:** the Direction button opens the confirmation sheet first. Its Continue button still opens Google Maps at the station coordinate. The in-app map is `react-native-maps`. Do not replace this.
- **Start Charging:** apply both rules. It stays hidden until a charger point is selected (the plan), and it is disabled when no slot is free or the station is under maintenance (`AGENTS.md`).
- **Station values:** counts, prices, distances, and fees come from helpers and data, never hard-coded in components.

## 6. Checks (after every stage and every change)

1. At the start of each stage, run both commands and record the error counts as the baseline:
   - `timeout 180 npx tsc -p tsconfig.check.json`
   - `npx expo lint`
2. After the stage, run them again. The counts must not rise above the baseline.
3. If a check fails because of your changes, stop and report the error. Do not hide, skip, or silence it, and do not continue.
4. `npx expo lint` skips the root `components` folder. Do not fix, configure, or un-ignore it, and do not touch `node_modules`, the ESLint config, or `dist`.
5. Stage 2 also needs `npx expo-doctor`.
6. If the project has an automated test setup, run the tests for the files you changed, and add or update tests for new helpers and hooks. If it has none, do not add one.
7. Go through the checklist at the end of each plan section. Mark each item as verified by code, or as not verifiable. You cannot run a device, so give me a manual device checklist for what you could not verify. Map, location, and pulse checks can run in Expo Go on a device. The pulse must be tested on a real Android phone.

## 7. Stage report

Use this format after each stage:

1. **What changed:** one short line per task.
2. **Checks:** TypeScript and lint counts, baseline and after.
3. **Plan checklist:** each item as verified, or not verifiable.
4. **Manual device checklist:** only for what you could not verify.
5. **Text elements** (when you added or changed any): each text element, its Figma font, and the font used in code. Report any mismatch.
6. **Files changed:** created, modified, and deleted, with full paths.
7. **Deviations and questions:** every place you followed `AGENTS.md` over a plan, anything you were not sure about, and anything I must decide.
8. The waiting line from section 3.

Begin at the resume point in section 2.
