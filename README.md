# Glassmorph

A mobile-first EV charging map interface built with Expo and React Native. The app explores a glassmorphism design system with floating controls, blurred overlays, and a stylized charging station map inspired by Voltbridge.

## Overview

This project is a front-end mockup for a charging-station discovery experience. It includes:

- a full-screen map background with station markers
- a glass-style vehicle selector in the top header
- floating action buttons for wallet balance, search, filters, and location
- a bottom navigation bar with a highlighted scan action
- responsive, full-screen layout scaled to the available viewport

## Current project structure

```text
.
├── src/
│   ├── app/
│   │   ├── _layout.tsx
│   │   └── index.tsx
│   ├── components/
│   │   └── vehicleDropdown/
│   │       └── VehicleDropdown.tsx
│   └── types/
│       └── svg.d.ts
├── assets/
│   ├── expo.icon/
│   └── voltbridge/
├── app.json
├── babel.config.js
├── eslint.config.js
├── metro.config.js
├── package.json
├── README.md
├── tailwind.config.js
├── tsconfig.json
├── global.css
└── AGENTS.md
```

## Tech stack

- Expo SDK 57
- React Native 0.86
- TypeScript
- Expo Router
- NativeWind / Tailwind styling
- expo-blur
- expo-linear-gradient
- lucide-react-native
- @expo-google-fonts/poppins

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npx expo start
   ```

3. Run a platform target:

   ```bash
   npm run android
   npm run ios
   npm run web
   ```

## Design notes

The interface fills the available screen and scales its map markers and controls proportionally to the viewport. The map is intentionally styled as a high-contrast background with blurred glass layers and blue accent colors to reinforce the EV and charging-app theme.

See [summary.md](./summary.md) for an overview of the NativeWind design classes.

## Scripts

```bash
npm run start
npm run android
npm run ios
npm run web
npm run lint
```

## Notes

- The app currently behaves as a UI mockup and does not include real charging data or backend integration.
- The route entry point is `src/app/index.tsx`.
- Styling and app navigation are configured through Expo Router and the existing Expo app setup.
