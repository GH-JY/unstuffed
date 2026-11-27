// The four deterministic screenshot scenes. They are built from the real world, the real update loop
// and the real renderer, then painted twice and flagged with `window.__shotReady` for the judge's
// capture script. `?shot=<name>&seed=<n>` picks one; no art here is bespoke to the shots.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { emitDust, emitSparkles, updateParticles } from './particles.js';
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
  turkey.x = 720;
  turkey.y = 380;
  turkey.facing = 0; // charging right, straight at the open gate
  turkey.stamina = 62;

  // Bram is caught behind the bird, lantern beam raking down-right over its tail.
  const farmer = state.farmer;
  farmer.x = 520;
  farmer.y = 210;
  farmer.facing = Math.atan2(turkey.y - farmer.y, turkey.x - farmer.x);
  startChase(farmer, turkey.x, turkey.y);
  farmer.stun = 0.35; // planted for the staging ticks, so the cone lands where it is aimed

  // One pumpkin already rolling down the right-hand lane, one more warning at the top of its lane.
  spawnPumpkinAt(state.hazards.list, 1000, 462, 215);
  spawnPumpkin(state.hazards.list, 300, { warn: 0.85, speed: 190, sway: 0 });

  const rng = createRandom(seed + 11);
  emitDust(state.particles, 678, 394, 8, rng);
  emitDust(state.particles, 648, 404, 6, rng);
  emitDust(state.particles, 616, 414, 4, rng);

  for (let i = 0; i < 6; i += 1) world.update(STEP, IDLE);

  state.banner = null;
  state.score = 1470;
  state.cornCount = 2;
  state.lives = 3;
  state.gobbleCd = 0;
  state.time = 42.3;
  turkey.stamina = 60;
  turkey.moving = true;
  turkey.z = 0;
  state.cornField[0].taken = true;
  state.cornField[1].taken = true;

  updateParticles(state.particles, 0.1);
}

function stageKitchen(world, seed) {
  const state = world.state;
  world.reset(seed);
  world.startStage(2);
  state.banner = null;
  freezeSoilTimers(state.hazards);

  // All three oven jets are lit for the frame: clock 0.85 plus fourteen 1/60 s ticks keeps each in
  // its 'on' window (1.08, 1.40 and 1.72 on a 3.8 s cycle).
  state.hazards.clock = 0.85;

  const turkey = state.turkey;
  // The bird sprints right into a real hop and, fourteen ticks later, hangs at the apex over the
  // bare checker between the first and second jets: the flames of the leftmost jet lick up just
  // behind its tail fan, while the body and head sit over clear floor. Its hit circle clears the
  // flame slot at ground y 444 (radius 18 reaches 462; the jet top is 470), so this is a real,
  // damage-free pose from the shipped update loop.
  turkey.x = 250;
  turkey.y = 444;
  turkey.facing = 0;
  turkey.stamina = 42;

  // Cobb scans from the right; his lantern cone washes across the checker toward the bird.
  const farmer = state.farmer;
  farmer.x = 960;
  farmer.y = 420;
  farmer.facing = 2.9;
  farmer.wait = 5;
  farmer.sweep = 0;

  const run = { mx: 1, my: 0, sprint: false, hop: true, hide: false, gobble: null };
  for (let i = 0; i < 14; i += 1) {
    world.update(STEP, run);
    run.hop = false;
  }

  // Keep the simulated hop pose (z, hopT, facing); only pin the bird's exact ground spot, in the
  // clear gap between the two jets so its whole silhouette reads against pale checker.
  turkey.x = 310;
  turkey.y = 444;

  // A carving knife on a rising diagonal above the tail: the handle sits just over the tail fan
  // and the blade climbs up-right past the shoulder, with its ghosts and speed lines trailing left
  // and staying above both the bird and the flame tips. The blade never crosses the body or head.
  spawnKnifeAt(state.hazards.list, 298, 350, -0.22, 520);
  const knife = state.hazards.list[state.hazards.list.length - 1];
  knife.spin = knife.angle + Math.PI; // blade leads the flight, handle trails

  const rng = createRandom(seed + 29);
  // Embers at the three lit jets, kept clear of the bird so no spark reads as fire on it.
  emitSparkles(state.particles, 150, 486, 8, rng, '#f4a62c');
  emitSparkles(state.particles, 270, 484, 8, rng, '#ffd27a');
  emitSparkles(state.particles, 392, 478, 10, rng, '#e8781f');
  emitSparkles(state.particles, 558, 478, 10, rng, '#ffc862');
  // A second, higher burst so the embers read as sparks in the air, not just glow at the grates.
  emitSparkles(state.particles, 396, 424, 6, rng, '#f4a62c');
  emitSparkles(state.particles, 562, 430, 6, rng, '#ffd27a');
  // Dust hanging under the bird's shadow, kept in the clear gap so it never washes over a flame.
  emitDust(state.particles, 292, 456, 4, rng);
  emitDust(state.particles, 314, 461, 4, rng);
  emitDust(state.particles, 664, 560, 4, rng);

  state.banner = null;
  state.score = 3120;
  state.cornCount = 4;
  state.lives = 2;
  state.gobbleCd = 0;
  state.time = 91.7;
  turkey.stamina = 39;
  turkey.moving = true;
  turkey.invuln = 0;
  state.cornField[0].taken = true;
  state.cornField[1].taken = true;
  state.cornField[2].taken = true;
  state.cornField[3].taken = true;

  updateParticles(state.particles, 0.1);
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
