# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Deploy

To publish to the live web server, run [`deploy.bat`](deploy.bat) from the project root. It does `npm run build`, then `robocopy /MIR` the `dist/` folder to the deploy target (`Q:\farmytrail`). No other deploy command should be used.

## Commands

- `npm run dev` — Vite dev server with hot reload.
- `npm run build` — Type-check + emit static `dist/`.
- `npm run preview` — Serve the built `dist/` locally.
- `npm test` — Run engine unit tests once (vitest).
- `npm run test:watch` — Tests in watch mode.

## Architecture

Pure-function game engine + thin React renderer.

- **[src/game/engine.ts](src/game/engine.ts)** — all gameplay logic as pure functions (`endTurn`, `plantTile`, `harvestTile`, `applyEvent`, `applyEffects`, `computeMaxAP`, etc.). State in → state out. No side effects, no React.
- **[src/game/state.ts](src/game/state.ts)** — `reducer(store, action)` is the only place that calls engine functions. Components dispatch actions; they never call engine functions directly.
- **[src/hooks/useGame.ts](src/hooks/useGame.ts)** — wraps `useReducer` over the reducer; returns `{ store, act }`.
- **[src/game/types.ts](src/game/types.ts)** — single source of truth for shapes (`State`, `Tile`, `Crop`, `GameEvent`, `IrrigationStrategy`, etc.).
- **[src/game/data/](src/game/data/)** — all static, editable game content: `locations.ts`, `crops.ts`, `events.ts` (the sphere explanation copy lives here).
- **[src/components/](src/components/)** — one component per UI surface; they read from `state` and dispatch actions.

When adding a new gameplay mechanic, the order is usually: type in `types.ts` → engine function in `engine.ts` → engine test in `engine.test.ts` → action in `state.ts` reducer → UI in a component.

## Key gameplay invariants

- A turn = 3 weeks. Engine ticks weekly internally (`tickWeek`), looped 3× per `endTurn`.
- Action points (AP) scale with family members and morale (`computeMaxAP`). Reset on every `endTurn`; unused AP is lost.
- Events are capped at 1 major + 5 minor per year via `state.eventsThisYear`. Major = drought/flood/hurricane/blizzard.
- 1 week of insufficient food = immediate game over (`familyUpkeep`). The market sells food at `FOOD_MARKET_PRICE`.
- Money is imaginary dollars (`$`). The UI uses `$` everywhere; no "credits" or "cr" strings should be reintroduced.

## Tweaking content vs. code

The user often asks for balance changes (seed costs, sell prices, plant windows, event probabilities, starting cash). These almost always belong in [src/game/data/](src/game/data/) — not in `engine.ts`. Edit the data file; the dev server hot-reloads.
