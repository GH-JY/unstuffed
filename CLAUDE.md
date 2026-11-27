# The Unstuffed — turkey-run-game-01 entry

This repository is the make.fun entry for competition `turkey-run-game-01` ("Make the best turkey escape game"). Read the kit rules before writing code:

- Kit: `D:\P\my.fun\dl-tr6\turkey-run-kit\`
- Rules: `D:\P\my.fun\dl-tr6\turkey-run-kit\RULES.txt` — read the whole file (437 lines).
- Kit metadata: `D:\P\my.fun\dl-tr6\turkey-run-kit\kit.json`

Fixed files are already in place and must not change: `main.ts`, `vendor/makefun-game.ts`, `LICENSE`, `.makefun/owner.json`, and the badge block in `README.md`. `main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` through `buildDossier` from `vendor/makefun-game.ts`.

## What to build

"The Unstuffed" — a complete, original, top-down turkey escape game. It is Thanksgiving morning; the turkey must cross the farmyard, the farmhouse and the kitchen and get out the back door before dinner.

- `game/index.html` opens in desktop Chrome with no build step and no network requests. All art is drawn on canvas; all sound is synthesised with WebAudio (start the audio context on first input; the game must play fine muted).
- Three stages, each a real escalation:
  1. **The Farmyard** — rolling pumpkins from the top of the lane, hay bales to hide behind, corn to collect, the gate to the farmhouse.
  2. **The Farmhouse** — sliding chairs and falling pots, tables to hide under, a second and twitchier farmer.
  3. **The Kitchen** — oven fire jets with a telegraphed glow, flying carving knives, counters to duck behind, the back door out.
- The farmer hunts with a lantern vision cone. State machine `PATROL → SUSPICIOUS → CHASE → SEARCH → PATROL`: he sees you and chases; loses sight and checks the last place he saw you; gives up after a few seconds. Vision is blocked by props and walls. Hiding near a hay bale, bush, table or counter hides you — but if he *saw* you hide, he walks over and flushes you out.
- Controls: WASD/arrows move; Shift sprint (stamina-limited); Space hop over low hazards; E hide/unhide; mouse click a gobble decoy that lures the farmer to the clicked spot (cooldown); Esc pause; R restart.
- HUD: 3 hearts, corn count and score, stage name, stamina bar, arrow toward the exit. Best score in localStorage (guarded).
- End screens: caught (hearts gone or grabbed) and escaped (back door). Both show score, corn, time and "R to run again".
- Feedback: "!"/"?" bubbles, spotted sting, hit flash and feathers, pickup sparkle, hop dust, oven roar, win fanfare; M mutes.
- Fair tuning: hazards telegraph for at least 0.6 s; about 1.2 s of invulnerability after a hit; sprint slightly faster than a chasing farmer but stamina-limited; a search gives up after a few seconds.
- Art: hand-drawn procedural canvas in one coherent autumn palette (rust, ochre, brown, cream, olive). Big, readable silhouettes: round turkey with a fanned tail and red wattle; farmer in a straw hat with a lantern; corn cobs; hay bales; pumpkins; checkered kitchen floor; stove and carving knives. Comic timing in the props and bubbles. No copied art, no copied game code.

## Deterministic screenshots (`?shot=`)

`game/src/shots.js` builds four deterministic scenes out of the *real* game code (real entities, real update loop, scripted input), at `?shot=<name>&seed=<n>`, and sets `window.__shotReady = true` after two painted frames. Names: `title`, `farmyard`, `kitchen`, `escaped`.

- `title` — logo "THE UNSTUFFED", tagline, controls list, press start, autumn farm art.
- `farmyard` — the cover: turkey in the yard, farmer mid-chase with a red cone and "!", a rolling pumpkin, corn, HUD showing 3 hearts, score and stage 1.
- `kitchen` — turkey dodging an oven fire jet and a flying knife, HUD showing 2 hearts and stage 3.
- `escaped` — the end screen with the score breakdown and restart prompt.

The judge's contact sheet fits the first screenshot by name into 768×480 and shows the others in a row beneath it, plus a short source outline (paths, sizes, first declarations). So `1-farmyard.jpg` is the cover, HUD text stays large, and each source file has one clear job so the outline reads well.

Save as `screenshots/1-farmyard.jpg`, `2-title.jpg`, `3-kitchen.jpg`, `4-escaped.jpg`: JPEG, 1280×720, quality ~92, each **≤ 262144 bytes**, whole frames only. Add `shots.json` at the repo root mapping name → query → what it shows.

## File layout

One job per file, named for the job, all under `game/src/` (names indicative — keep them honest):

| file | job |
|---|---|
| `main.js` | boot, fixed-step loop, screen flow |
| `config.js` | tuning constants |
| `random.js` | seeded RNG |
| `input.js` | keyboard, mouse, pointer→world |
| `audio.js` | WebAudio synthesis |
| `art.js` | palette and drawing primitives |
| `turkey.js` | player movement, sprint, hop, hiding |
| `farmer.js` | vision cone, patrol/chase/search |
| `hazards.js` | pumpkins, chairs, pots, fire jets, knives |
| `corn.js` | collectibles and pickups |
| `stages.js` | the three stage layouts |
| `world.js` | update and collision orchestration |
| `hud.js` | HUD |
| `screens.js` | title, pause, end screens |
| `particles.js` | feathers, dust, sparks |
| `render.js` | draws the world |
| `shots.js` | deterministic scenes |

`game/index.html` is one canvas plus a visually hidden live region. No frameworks, no external assets, no npm packages.

## Process

1. Read `RULES.txt` fully. Read `starter/main.ts`, `starter/serve.ts`, `starter/shots.json` and skim `starter/game/src/{main,shots}.js` only for kit conventions. Do not copy the starter game's code; write your own.
2. Copy `starter/serve.ts` to `.qa/serve.ts` and serve this repo's `game/` on **port 8091** (port 8080 is in use): `node .qa/serve.ts --port 8091`.
3. Drive the game with Playwright to prove it works end to end. Playwright is preinstalled in the npx cache:

```js
import { createRequire } from 'node:module';
const require = createRequire('C:/Users/Administrator/AppData/Local/npm-cache/_npx/31e32ef8478fbf80/node_modules/x.js');
const { chromium } = require('playwright');
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
```

   Script real play: keyboard down/up, wait, read `window.game`-style debug state if you expose one, and assert: movement changes position; sprint drains stamina; hop works; hiding blocks the cone; being seen starts a chase; a hazard hit costs a heart; 0 hearts shows the caught screen; R restarts; reaching the exit shows the escaped screen.
4. Screenshot with `.qa/shoot.mjs` (1280×720, JPEG quality 92, wait for `__shotReady`, 150 ms settle). Look at every shot and iterate until each is readable at 768×480: big silhouettes, legible HUD, nothing important near the edges.
5. Build the dossier: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`; then check `out/dossier.json`, `out/game/`, `out/screenshots/`, the 256 KiB screenshot cap, and the 48 MiB / 993-file game cap.
6. Commit locally as you go with clear messages. Do not push; the person publishes.

## Hard checks before you finish

- [ ] `game/index.html` loads in Chrome with zero console errors and zero network requests beyond `127.0.0.1:8091`.
- [ ] All four shots reach `__shotReady` and render.
- [ ] The scripted playthrough exercises every mechanic and every end state above.
- [ ] `out/dossier.json` is written; `out/game/` and `out/screenshots/` are populated; screenshots ≤ 262144 bytes each.
- [ ] `git status` is clean after the final commit (`out/` and `.qa/` are ignored).
