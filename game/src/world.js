// The run: one world holds the turkey, the farmer, the hazards, the corn, hiding, the clock, the
// score and the three-stage flow. It advances in fixed steps and reports what happened as events,
// so the screen, the sound and the HUD all react in one place.
import { PLAYER, ROOM, SCORE, GOBBLE, BEST_KEY } from './config.js';
import { clamp } from './art.js';
import { createRandom } from './random.js';
import { buildStage, STAGES } from './stages.js';
import { createTurkey, resetTurkey, updateTurkey } from './turkey.js';
import { createFarmer, updateFarmer, canSee, lureFarmer, markFlush, startChase, STATE } from './farmer.js';
import { createHazards, updateHazards } from './hazards.js';
import { collectCorn } from './corn.js';
import { createParticles, emitDust, emitFeathers, emitSparkles, emitShards, emitRing, updateParticles } from './particles.js';

export const EV = {
  HIT: 1,
  CAUGHT: 2,
  ESCAPED: 4,
  STAGE_CLEAR: 8,
  SPOTTED: 16,
  PICKUP: 32,
  GOLDEN: 64,
  HIDE: 128,
  FLUSH: 256,
  GOBBLE: 512,
  HOP: 1024,
};

export function findHideSpot(stage, turkey) {
  let best = null;
  let bestDist = PLAYER.hideReach;
  for (let i = 0; i < stage.hides.length; i += 1) {
    const spot = stage.hides[i];
    const d = Math.hypot(spot.peekX - turkey.x, spot.peekY - turkey.y);
    if (d < bestDist) {
      bestDist = d;
      best = spot;
    }
  }
  return best;
}

function resolveCircleRect(ent, rect) {
  const nx = clamp(ent.x, rect.x, rect.x + rect.w);
  const ny = clamp(ent.y, rect.y, rect.y + rect.h);
  const dx = ent.x - nx;
  const dy = ent.y - ny;
  const r = ent.radius;
  const d2 = dx * dx + dy * dy;
  if (d2 >= r * r) return;
  if (d2 > 0.0001) {
    const d = Math.sqrt(d2);
    ent.x = nx + (dx / d) * r;
    ent.y = ny + (dy / d) * r;
    return;
  }
  const left = ent.x - rect.x;
  const right = rect.x + rect.w - ent.x;
  const top = ent.y - rect.y;
  const bottom = rect.y + rect.h - ent.y;
  const m = Math.min(left, right, top, bottom);
  if (m === left) ent.x = rect.x - r;
  else if (m === right) ent.x = rect.x + rect.w + r;
  else if (m === top) ent.y = rect.y - r;
  else ent.y = rect.y + rect.h + r;
}

function moveEntity(ent, dx, dy, props) {
  ent.x += dx;
  for (let pass = 0; pass < 2; pass += 1) {
    for (let i = 0; i < props.length; i += 1) resolveCircleRect(ent, props[i]);
  }
  ent.y += dy;
  for (let pass = 0; pass < 2; pass += 1) {
    for (let i = 0; i < props.length; i += 1) resolveCircleRect(ent, props[i]);
  }
}

export function createWorld() {
  const state = {
    seed: 1,
    run: 0,
    stageIndex: 0,
    stage: null,
    turkey: createTurkey(0, 0),
    farmer: null,
    hazards: null,
    particles: createParticles(),
    cornField: [],
    route: [],
    props: [],
    lives: 3,
    score: 0,
    cornCount: 0,
    time: 0,
    gobbleCd: 0,
    banner: null,
    shake: 0,
    flash: 0,
    transition: 0,
    nextStage: 0,
    caught: null,
    escaped: false,
    timeBonus: 0,
    heartBonus: 0,
    prompt: '',
    nearHide: null,
    newBest: false,
  };
  let rng = createRandom(1);

  function startStage(index) {
    state.stageIndex = index;
    state.stage = buildStage(index);
    state.cornField = state.stage.corn;
    state.route = state.stage.route;
    state.props = [...state.stage.solids, ...state.stage.hides];
    const def = STAGES[index];
    resetTurkey(state.turkey, def.start.x, def.start.y);
    state.farmer = createFarmer(def, def.farmerStart.x, def.farmerStart.y, def.farmerStart.facing);
    state.hazards = createHazards(state.stage);
    state.transition = 0;
    state.banner = {
      title: `STAGE ${def.number} - ${def.name.toUpperCase()}`,
      sub: def.tagline,
      t: 2.4,
      max: 2.4,
    };
    state.prompt = '';
    state.nearHide = null;
    rng = createRandom(state.seed + index * 7919 + state.run * 131);
  }

  function reset(seed) {
    state.seed = seed >>> 0;
    state.run += 1;
    state.lives = 3;
    state.score = 0;
    state.cornCount = 0;
    state.time = 0;
    state.gobbleCd = 0;
    state.caught = null;
    state.escaped = false;
    state.timeBonus = 0;
    state.heartBonus = 0;
    state.shake = 0;
    state.newBest = false;
    state.flash = 0;
    state.particles.length = 0;
    startStage(0);
  }

  function nextStage() {
    if (state.stageIndex >= STAGES.length - 1) return;
    state.score += SCORE.stage;
    state.banner = {
      title: 'STAGE CLEAR',
      sub: `${STAGES[state.stageIndex].name} behind you`,
      t: 1.6,
      max: 1.6,
    };
    state.transition = 1.6;
    state.nextStage = state.stageIndex + 1;
  }

  function escape() {
    state.timeBonus = Math.max(SCORE.timeMin, Math.round(SCORE.timeBase - state.time * SCORE.timeRate));
    state.heartBonus = state.lives * SCORE.heart;
    state.score += state.timeBonus + state.heartBonus;
    state.escaped = true;
    emitSparkles(state.particles, state.turkey.x, state.turkey.y, 26, rng, '#e9b94e');
  }

  function damage() {
    const t = state.turkey;
    if (t.hidden || t.invuln > 0 || state.transition > 0) return 0;
    state.lives -= 1;
    t.invuln = PLAYER.invuln;
    state.shake = 0.55;
    state.flash = 0.4;
    emitFeathers(state.particles, t.x, t.y, 10, rng);
    if (state.lives <= 0) {
      state.caught = 'hearts';
      return EV.HIT | EV.CAUGHT;
    }
    return EV.HIT;
  }

  function eject(spot, farmer) {
    const t = state.turkey;
    const away = Math.atan2(spot.cy - farmer.y, spot.cx - farmer.x);
    let bestX = spot.peekX;
    let bestY = spot.peekY;
    let bestScore = -1;
    for (let i = 0; i < 16; i += 1) {
      const angle = away + (i / 16) * Math.PI * 2;
      const x = clamp(spot.cx + Math.cos(angle) * 82, ROOM.x + 30, ROOM.x + ROOM.w - 30);
      const y = clamp(spot.cy + Math.sin(angle) * 82, ROOM.y + 30, ROOM.y + ROOM.h - 30);
      let free = true;
      for (const prop of state.props) {
        if (x > prop.x - 18 && x < prop.x + prop.w + 18 && y > prop.y - 18 && y < prop.y + prop.h + 18) {
          free = false;
          break;
        }
      }
      if (!free) continue;
      const score = Math.hypot(x - farmer.x, y - farmer.y);
      if (score > bestScore) {
        bestScore = score;
        bestX = x;
        bestY = y;
      }
    }
    t.hidden = false;
    t.hideSpot = null;
    t.x = bestX;
    t.y = bestY;
    t.vx = 0;
    t.vy = 0;
    t.invuln = Math.max(t.invuln, 0.5);
    emitFeathers(state.particles, spot.cx, spot.cy, 8, rng);
    emitDust(state.particles, bestX, bestY, 6, rng);
    return startChase(farmer, t.x, t.y);
  }

  function update(dt, cmd) {
    const events = { bits: 0, sounds: new Set() };
    const t = state.turkey;
    const stage = state.stage;

    state.shake = Math.max(0, state.shake - dt);
    state.flash = Math.max(0, state.flash - dt);
    state.gobbleCd = Math.max(0, state.gobbleCd - dt);
    if (state.banner) {
      state.banner.t -= dt;
      if (state.banner.t <= 0) state.banner = null;
    }

    if (state.transition > 0) {
      state.transition -= dt;
      updateParticles(state.particles, dt);
      if (state.transition <= 0) startStage(state.nextStage);
      return events;
    }

    state.time += dt;

    // Hiding and coming back out.
    if (cmd.hide && !t.hidden) {
      const spot = findHideSpot(stage, t);
      if (spot) {
        const seen = canSee(state.farmer, t, stage.occluders);
        t.hidden = true;
        t.hideSpot = spot;
        t.x = spot.cx;
        t.y = spot.cy;
        t.vx = 0;
        t.vy = 0;
        events.bits |= EV.HIDE;
        emitDust(state.particles, spot.peekX, spot.peekY, 5, rng);
        if (seen) {
          if (state.farmer.state === STATE.CHASE) markFlush(state.farmer, spot);
          else lureFarmer(state.farmer, spot.peekX, spot.peekY);
        }
      }
    } else if (cmd.hide && t.hidden) {
      const spot = t.hideSpot;
      t.hidden = false;
      t.hideSpot = null;
      t.x = spot.peekX;
      t.y = spot.peekY;
      events.bits |= EV.HIDE;
    }

    state.nearHide = t.hidden ? t.hideSpot : findHideSpot(stage, t);

    // The bird.
    const hopFlags = updateTurkey(t, cmd, dt);
    if (hopFlags.hopStarted) {
      events.bits |= EV.HOP;
      emitDust(state.particles, t.x, t.y + 10, 6, rng);
    }
    if (!t.hidden) moveEntity(t, 0, 0, state.props);

    // Corn.
    const picked = collectCorn(state.cornField, t);
    for (const cob of picked) {
      state.cornCount += 1;
      state.score += cob.golden ? SCORE.goldenCorn : SCORE.corn;
      events.bits |= cob.golden ? EV.GOLDEN : EV.PICKUP;
      emitSparkles(state.particles, cob.x, cob.y, cob.golden ? 16 : 10, rng, cob.golden ? '#f5e7c9' : '#e9b94e');
      events.sounds.add(cob.golden ? 'golden' : 'pickup');
    }

    // The gobble decoy.
    if (cmd.gobble && state.gobbleCd <= 0) {
      const gx = clamp(cmd.gobble.x, ROOM.x + 20, ROOM.x + ROOM.w - 20);
      const gy = clamp(cmd.gobble.y, ROOM.y + 20, ROOM.y + ROOM.h - 20);
      state.gobbleCd = GOBBLE.cooldown;
      emitRing(state.particles, gx, gy, '#e9b94e', 20);
      emitRing(state.particles, gx, gy, '#b04a22', 34);
      lureFarmer(state.farmer, gx, gy);
      events.bits |= EV.GOBBLE;
    }

    // Hazards.
    const hazards = updateHazards(state.hazards, t, state.props, dt, rng);
    for (const sound of hazards.sounds) events.sounds.add(sound);
    for (const burst of hazards.bursts) {
      if (burst.kind === 'pot') {
        emitShards(state.particles, burst.x, burst.y, 10, rng);
        events.sounds.add('pot');
      } else if (burst.kind === 'chair') {
        emitDust(state.particles, burst.x, burst.y, 6, rng);
        events.sounds.add('chair');
      } else {
        emitSparkles(state.particles, burst.x, burst.y, 8, rng, '#d99a33');
      }
    }
    if (hazards.hits.length > 0) {
      const bits = damage();
      if (bits) {
        events.bits |= bits;
        events.sounds.add('hit');
        if (bits & EV.CAUGHT) {
          updateParticles(state.particles, dt);
          return events;
        }
      }
    }

    // The farmer.
    const farmerOut = updateFarmer(state.farmer, t, dt, {
      rects: stage.occluders,
      route: stage.route,
      hides: stage.hides,
      exit: { x: stage.exitX, y: stage.exitY },
      move(f, dx, dy) {
        moveEntity(f, dx, dy, state.props);
      },
    });
    if (farmerOut.spotted) {
      events.bits |= EV.SPOTTED;
      events.sounds.add('spotted');
    }
    if (farmerOut.flushed || farmerOut.checkedSpot) {
      const spot = farmerOut.flushedSpot ?? farmerOut.checkedSpot;
      if (t.hidden && t.hideSpot === spot) {
        eject(spot, state.farmer);
        events.bits |= EV.FLUSH;
        events.sounds.add('flush');
      }
    }
    // Peeking: tucked into a hide spot while the farmer searches close by, the bird pokes its
    // head out and watches the lantern pass. Purely visual, but it makes hiding read as a choice.
    const peekSpot = t.hideSpot;
    t.peeking = Boolean(
      t.hidden &&
      peekSpot &&
      (state.farmer.state === STATE.SEARCH || state.farmer.state === STATE.SUSPICIOUS) &&
      Math.hypot(state.farmer.x - peekSpot.peekX, state.farmer.y - peekSpot.peekY) < 320
    );

    if (!t.hidden && state.farmer.state === STATE.CHASE) {
      const d = Math.hypot(state.farmer.x - t.x, state.farmer.y - t.y);
      if (d < PLAYER.catchRadius + 6) {
        state.caught = 'grabbed';
        emitFeathers(state.particles, t.x, t.y, 18, rng);
        events.bits |= EV.CAUGHT;
        updateParticles(state.particles, dt);
        return events;
      }
    }

    // The way out.
    if (!t.hidden && Math.hypot(t.x - stage.exitX, t.y - stage.exitY) < 52) {
      if (state.stageIndex < STAGES.length - 1) {
        nextStage();
        events.bits |= EV.STAGE_CLEAR;
        events.sounds.add('stage');
      } else {
        escape();
        events.bits |= EV.ESCAPED;
        events.sounds.add('win');
      }
    }

    updateParticles(state.particles, dt);
    return events;
  }

  function readBest() {
    try {
      return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
    } catch {
      return 0;
    }
  }

  return { state, reset, update, startStage, readBest };
}
