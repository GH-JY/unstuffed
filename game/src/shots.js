// The four deterministic screenshot scenes. They are built from the real world, the real update loop
// and the real renderer, then painted twice and flagged with `window.__shotReady` for the judge's
// capture script. `?shot=<name>&seed=<n>` picks one; no art here is bespoke to the shots.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { emitDust, emitSparkles } from './particles.js';
import { drawGame } from './render.js';
import { drawHud } from './hud.js';
import { drawTitle, drawEscaped } from './screens.js';
import { spawnPumpkin, spawnPumpkinAt, spawnKnifeAt } from './hazards.js';
import { startChase } from './farmer.js';

const NAMES = ['title', 'farmyard', 'kitchen', 'escaped'];
const TITLE_BEST = 5340;
const IDLE = { mx: 0, my: 0, sprint: false, hop: false, hide: false, gobble: null };

export function shotRequested() {
  const name = new URLSearchParams(window.location.search).get('shot');
  return NAMES.includes(name);
}

export function shotName() {
  return new URLSearchParams(window.location.search).get('shot') ?? 'title';
}

function freezeSoilTimers(hazards) {
  hazards.timers.pumpkin = 999;
  hazards.timers.chair = 999;
  hazards.timers.pot = 999;
  hazards.timers.knife = 999;
}

function stageFarmyard(world, seed) {
  const state = world.state;
  world.reset(seed);
  state.banner = null;
  freezeSoilTimers(state.hazards);

  const turkey = state.turkey;
  turkey.x = 545;
  turkey.y = 470;
  turkey.facing = -0.4;
  turkey.stamina = 68;

  const farmer = state.farmer;
  farmer.x = 764;
  farmer.y = 330;
  farmer.facing = Math.atan2(turkey.y - farmer.y, turkey.x - farmer.x);
  startChase(farmer, turkey.x, turkey.y);
  farmer.stun = 0;

  spawnPumpkinAt(state.hazards.list, 1000, 338, 215);
  spawnPumpkin(state.hazards.list, 300, { warn: 0.85, speed: 190, sway: 0 });

  for (let i = 0; i < 6; i += 1) world.update(STEP, IDLE);

  state.banner = null;
  state.score = 1470;
  state.cornCount = 2;
  state.lives = 3;
  state.gobbleCd = 0;
  state.time = 42.3;
  turkey.stamina = 66;
  state.cornField[0].taken = true;
  state.cornField[1].taken = true;

  const rng = createRandom(seed + 11);
  emitDust(state.particles, turkey.x, turkey.y + 12, 5, rng);
}

function stageKitchen(world, seed) {
  const state = world.state;
  world.reset(seed);
  world.startStage(2);
  state.banner = null;
  freezeSoilTimers(state.hazards);
  state.hazards.clock = 1.1;

  const turkey = state.turkey;
  turkey.x = 560;
  turkey.y = 548;
  turkey.facing = 0.18;
  turkey.hopT = 0.28;
  turkey.stamina = 44;

  const farmer = state.farmer;
  farmer.x = 1010;
  farmer.y = 636;
  farmer.facing = Math.PI * 0.82;

  spawnKnifeAt(state.hazards.list, 424, 522, 0.02, 565);

  for (let i = 0; i < 2; i += 1) world.update(STEP, IDLE);

  state.banner = null;
  state.score = 3120;
  state.cornCount = 4;
  state.lives = 2;
  state.gobbleCd = 0;
  state.time = 91.7;
  turkey.stamina = 41;
  turkey.z = 24;
  state.cornField[0].taken = true;
  state.cornField[1].taken = true;
  state.cornField[2].taken = true;
  state.cornField[3].taken = true;

  const rng = createRandom(seed + 29);
  emitDust(state.particles, turkey.x, turkey.y + 8, 4, rng);
  emitSparkles(state.particles, 420, 486, 7, rng, '#e9b94e');
}

export function runShot(name, seed, ctx) {
  const scene = NAMES.includes(name) ? name : 'title';
  window.__shotName = scene;
  window.__shotReady = false;

  let paint;
  if (scene === 'title') {
    paint = () => drawTitle(ctx, 2.15, TITLE_BEST, false);
  } else if (scene === 'escaped') {
    const world = createWorld();
    const state = world.state;
    world.reset(seed);
    state.score = 5340;
    state.cornCount = 5;
    state.time = 149.6;
    state.lives = 2;
    state.timeBonus = 150;
    state.heartBonus = 400;
    state.escaped = true;
    paint = () => drawEscaped(ctx, state, 0.46, TITLE_BEST);
  } else {
    const world = createWorld();
    if (scene === 'farmyard') stageFarmyard(world, seed);
    else stageKitchen(world, seed);
    paint = () => {
      drawGame(ctx, world.state, 1.05);
      drawHud(ctx, world.state, 1.05, false);
    };
  }

  let painted = 0;
  const frame = () => {
    paint();
    painted += 1;
    if (painted >= 2) {
      window.__shotReady = true;
      return;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
