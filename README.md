# Starward Drift

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Cresten1/starward-drift/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Cresten1/starward-drift/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

Entered in make.fun's [Make the best space exploration game](https://make.fun/bounty/best-space-exploration-game-20261204-1200) bounty. Referral code: mh90zmvx.

An original space exploration game for the desktop browser, built from
static files with no build step and no network calls. Open
`game/index.html` from any static server and fly.

## The game

Nine uncharted worlds circle Meridian Station. You have one small ship
and a tank of fuel, and fuel is the only promise you make: every burn is
a decision, because the far worlds pay the most data and cost the most
to reach.

- **Fly** — Newtonian thrust and drift. W/↑ thrust, A/D steer, S retro burn.
- **Scan** — SPACE (or E) sends a pulse that charts the worlds it touches,
  answering with names, kinds and distances in the expedition log.
- **Survey** — hold inside a world's dashed ring to survey it: a finding,
  data for the archive, sometimes a cached fuel cell.
- **Trade** — dock at Meridian and trade data for fuel (1 data = 4 fuel).
  Run dry with no data and Meridian extends credit exactly once.
- **Drift** — when the tanks are empty and the ship stops, the expedition
  is logged and scored: data earned, worlds surveyed, time flown.

Asteroid belt included. Collisions cost emergency fuel. The far dark
pays better.

## Layout

- `game/index.html` — the page and its panels
- `game/style.css` — the ship's-glass styling
- `game/src/` — the game, one job per file: `config` (tuning),
  `random` (seeded generation), `world` (the star system), `ship`
  (flight), `scan` (the pulse), `discoveries` (surveys and the log),
  `render` (drawing the world), `hud` (instruments and minimap),
  `input`, `audio` (synthesized pings, no files), `main` (the loop)
- `screenshots/` — the maker's own renders of the game
- `main.ts`, `vendor/makefun-game.ts` — the make.fun handover program
  and dossier library, as the kit provides them

MIT licensed.
