# Four Spheres Farm 🌾

A small-family-farm simulator for environmental science. Pick one of three U.S. locations (Iowa, California, Georgia), manage weekly turns of money, food, and crops, and learn how every disaster and bonus you encounter is a chain reaction through the four Earth spheres — **Biosphere**, **Hydrosphere**, **Atmosphere**, and **Geosphere**.

Built with React 18 + TypeScript + Vite. No backend.

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

## Build

```bash
npm run build      # type-checks then emits static files to dist/
npm run preview    # serve the production build locally
```

## Test

```bash
npm test           # one-shot
npm run test:watch # watch mode
```

The tests cover the pure engine — turn loop, weighted rolls, planting rules, and event-effect application.

## Deploy

The build emits a fully static `dist/` directory. Any static / serverless host works:

### Vercel

```bash
npx vercel
```

Vercel auto-detects Vite; accept the defaults. Subsequent pushes redeploy.

### Netlify

- Drag-drop `dist/` to [Netlify Drop](https://app.netlify.com/drop), or
- Connect the repo with build command `npm run build` and publish directory `dist`.

### Cloudflare Pages

Connect repo → framework preset "Vite" → build `npm run build`, output `dist`.

### GitHub Pages

1. Add `base: '/<your-repo-name>/'` to `vite.config.ts`.
2. Run `npm run build`.
3. Push `dist/` to a `gh-pages` branch (e.g. via the `gh-pages` npm package or a GitHub Actions workflow).

## Tweaking the game for class

All static content lives under [src/game/data/](src/game/data/) and is plain TypeScript:

- [locations.ts](src/game/data/locations.ts) — the three farm locations, their soil, weather, and event weights.
- [crops.ts](src/game/data/crops.ts) — every crop's grow time, water need, sell price, seed cost, and edibility.
- [events.ts](src/game/data/events.ts) — disasters and bonuses, plus the **per-sphere explanation strings** shown in the event modal.

Edit any of these files; the dev server hot-reloads.

The game's engine is pure functions in [src/game/engine.ts](src/game/engine.ts) — tested in [engine.test.ts](src/game/engine.test.ts).

## Project layout

```
src/
├── App.tsx                     top-level: setup vs game vs end screen
├── main.tsx                    React bootstrap
├── styles/                     global + game CSS
├── game/
│   ├── data/                   locations, crops, events (educational content)
│   ├── types.ts                shared TypeScript types
│   ├── engine.ts               pure: turn loop, growth, effects
│   ├── engine.test.ts          vitest unit tests
│   └── state.ts                reducer + actions
├── hooks/
│   └── useGame.ts              wraps the reducer
└── components/                 React components (one per UI surface)
```
