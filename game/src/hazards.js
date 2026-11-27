// Everything that can hurt the turkey: pumpkins rolling down the lane, chairs sliding across the
// farmhouse, pots dropping from the ceiling, oven fire jets and thrown carving knives. Every hazard
// warns for at least 0.6 s before it can hurt, and each is a plain object the renderer can read.
import { ROOM } from './config.js';
import { isAirborne } from './turkey.js';

function circleRect(cx, cy, r, rect) {
  const nx = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const ny = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  return Math.hypot(cx - nx, cy - ny) < r;
}

function segmentDistance(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  let t = lenSq > 0 ? ((px - ax) * dx + (py - ay) * dy) / lenSq : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

export function createHazards(stage) {
  const def = stage.def;
  const list = [];
  if (def.fires) {
    for (const fire of def.fires) {
      list.push({
        kind: 'fire',
        x: fire.x,
        y: fire.y,
        w: fire.w,
        h: fire.h,
        period: fire.period,
        offset: fire.offset,
        warn: fire.warn,
        onTime: fire.on,
        jet: fire.jet ?? null,
        phase: 'idle',
        power: 0,
        lastPhase: 'idle',
      });
    }
  }
  return {
    def,
    list,
    clock: 0,
    timers: { pumpkin: 1.5, chair: 1.6, pot: 2.0, knife: 1.3 },
  };
}

/* ---------------------------------------------------------------- spawners */

export function spawnPumpkin(list, lane, opts = {}) {
  list.push({
    kind: 'pumpkin',
    x: lane,
    lane,
    y: ROOM.y + 22,
    r: 26,
    phase: 'warn',
    t: opts.warn ?? 0.85,
    warn: opts.warn ?? 0.85,
    speed: opts.speed ?? 180,
    spin: 0,
    sway: opts.sway ?? 0,
  });
}

export function spawnChair(list, { fromLeft, y, speed, warn }) {
  const x = fromLeft ? ROOM.x - 24 : ROOM.x + ROOM.w + 24;
  list.push({
    kind: 'chair',
    x,
    y,
    w: 42,
    h: 34,
    vx: (fromLeft ? 1 : -1) * speed,
    phase: 'warn',
    t: warn,
    warn,
    spin: 0,
  });
}

export function spawnPot(list, { x, y, warn }) {
  list.push({
    kind: 'pot',
    x,
    y,
    r: 21,
    phase: 'warn',
    t: warn,
    warn,
    fall: 0.26,
    spin: 0,
  });
}

export function spawnKnife(list, { x, y, angle, speed, warn }) {
  list.push({
    kind: 'knife',
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    angle,
    speed,
    r: 20,
    phase: 'warn',
    t: warn,
    warn,
    spin: angle,
  });
}

export function spawnPumpkinAt(list, x, y, speed) {
  list.push({
    kind: 'pumpkin',
    x,
    lane: x,
    y,
    r: 26,
    phase: 'live',
    t: 0,
    warn: 0.85,
    speed,
    spin: 0.4,
    sway: 0,
  });
}

export function spawnKnifeAt(list, x, y, angle, speed) {
  list.push({
    kind: 'knife',
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    angle,
    speed,
    r: 20,
    phase: 'live',
    t: 0,
    warn: 0.75,
    spin: angle,
  });
}

/* ---------------------------------------------------------------- update */

function spawnTimer(field, timerKey, configKey, rng) {
  const config = field.def[configKey];
  field.timers[timerKey] = rng.range(config.every[0], config.every[1]);
}

/**
 * Advance every hazard. Returns what the world should react to: `hits` (hazards touching the turkey),
 * `bursts` (pots smashing), `sounds` (a Set of sound names) and `knives` (freshly loosed knives).
 */
export function updateHazards(field, turkey, solids, dt, rng) {
  const hits = [];
  const bursts = [];
  const sounds = new Set();
  const fresh = [];
  field.clock += dt;

  // Spawners.
  if (field.def.pumpkins) {
    field.timers.pumpkin -= dt;
    if (field.timers.pumpkin <= 0) {
      const conf = field.def.pumpkins;
      const lane = rng.pick(conf.lanes);
      spawnPumpkin(field.list, lane, {
        warn: conf.warn,
        speed: rng.range(conf.speed[0], conf.speed[1]),
        sway: rng.range(-8, 8),
      });
      spawnTimer(field, 'pumpkin', 'pumpkins', rng);
      sounds.add('rumble');
    }
  }
  if (field.def.chairs) {
    field.timers.chair -= dt;
    if (field.timers.chair <= 0) {
      const conf = field.def.chairs;
      spawnChair(field.list, {
        fromLeft: rng.next() < 0.5,
        y: rng.pick(conf.lanes),
        speed: rng.range(conf.speed[0], conf.speed[1]),
        warn: conf.warn,
      });
      spawnTimer(field, 'chair', 'chairs', rng);
      sounds.add('chair');
    }
  }
  if (field.def.pots) {
    field.timers.pot -= dt;
    if (field.timers.pot <= 0) {
      const conf = field.def.pots;
      const x = Math.max(ROOM.x + 60, Math.min(ROOM.x + ROOM.w - 60, turkey.x + rng.range(-90, 90)));
      const y = Math.max(ROOM.y + 60, Math.min(ROOM.y + ROOM.h - 60, turkey.y + rng.range(-70, 70)));
      spawnPot(field.list, { x, y, warn: conf.warn });
      spawnTimer(field, 'pot', 'pots', rng);
    }
  }
  if (field.def.knives) {
    field.timers.knife -= dt;
    if (field.timers.knife <= 0) {
      const conf = field.def.knives;
      const edge = rng.int(0, 3);
      let x;
      let y;
      let aim;
      if (edge === 0) {
        x = rng.range(ROOM.x + 80, ROOM.x + ROOM.w - 80);
        y = ROOM.y - 30;
        aim = Math.atan2(turkey.y - y, turkey.x - x) + rng.range(-0.16, 0.16);
      } else if (edge === 2) {
        x = rng.range(ROOM.x + 80, ROOM.x + ROOM.w - 80);
        y = ROOM.y + ROOM.h + 30;
        aim = Math.atan2(turkey.y - y, turkey.x - x) + rng.range(-0.16, 0.16);
      } else if (edge === 1) {
        x = ROOM.x + ROOM.w + 30;
        y = rng.range(ROOM.y + 80, ROOM.y + ROOM.h - 80);
        aim = Math.atan2(turkey.y - y, turkey.x - x) + rng.range(-0.16, 0.16);
      } else {
        x = ROOM.x - 30;
        y = rng.range(ROOM.y + 80, ROOM.y + ROOM.h - 80);
        aim = Math.atan2(turkey.y - y, turkey.x - x) + rng.range(-0.16, 0.16);
      }
      spawnKnife(field.list, {
        x,
        y,
        angle: aim,
        speed: rng.range(conf.speed[0], conf.speed[1]),
        warn: conf.warn,
      });
      spawnTimer(field, 'knife', 'knives', rng);
      sounds.add('knife');
    }
  }

  // Live hazards.
  for (let i = field.list.length - 1; i >= 0; i -= 1) {
    const h = field.list[i];
    if (h.kind === 'pumpkin') {
      if (h.phase === 'warn') {
        h.t -= dt;
        if (h.t <= 0) {
          h.phase = 'live';
          h.y = ROOM.y - 26;
        }
      } else {
        h.y += h.speed * dt;
        h.x = h.lane + Math.sin(h.y * 0.02) * h.sway;
        h.spin += (h.speed * dt) / 26;
        for (const prop of solids) {
          if (circleRect(h.x, h.y, h.r * 0.8, prop)) {
            h.phase = 'dead';
            bursts.push({ kind: 'pumpkin', x: h.x, y: h.y });
            break;
          }
        }
        if (!turkey.hidden && !isAirborne(turkey) && Math.hypot(h.x - turkey.x, h.y - turkey.y) < h.r + turkey.radius - 4) {
          hits.push({ kind: 'pumpkin', x: h.x, y: h.y });
          h.phase = 'dead';
          bursts.push({ kind: 'pumpkin', x: h.x, y: h.y });
        }
        if (h.y > ROOM.y + ROOM.h + 50) h.phase = 'dead';
      }
    } else if (h.kind === 'chair') {
      if (h.phase === 'warn') {
        h.t -= dt;
        if (h.t <= 0) h.phase = 'live';
      } else {
        h.x += h.vx * dt;
        h.spin += h.vx * dt * 0.02;
        let broken = false;
        for (const prop of solids) {
          if (circleRect(h.x, h.y, 26, prop)) {
            h.phase = 'dead';
            bursts.push({ kind: 'chair', x: h.x, y: h.y });
            broken = true;
            break;
          }
        }
        if (!broken && !turkey.hidden && !isAirborne(turkey) && Math.hypot(h.x - turkey.x, h.y - turkey.y) < 30 + turkey.radius) {
          hits.push({ kind: 'chair', x: h.x, y: h.y });
          h.phase = 'dead';
          bursts.push({ kind: 'chair', x: h.x, y: h.y });
        }
        if (h.x < ROOM.x - 80 || h.x > ROOM.x + ROOM.w + 80) h.phase = 'dead';
      }
    } else if (h.kind === 'pot') {
      if (h.phase === 'warn') {
        h.t -= dt;
        if (h.t <= 0) {
          h.phase = 'fall';
          h.t = h.fall;
          h.spin = 0;
        }
      } else if (h.phase === 'fall') {
        h.t -= dt;
        h.spin += dt * 9;
        if (h.t <= 0) {
          h.phase = 'dead';
          bursts.push({ kind: 'pot', x: h.x, y: h.y });
          if (!turkey.hidden && Math.hypot(h.x - turkey.x, h.y - turkey.y) < 42) {
            hits.push({ kind: 'pot', x: h.x, y: h.y });
          }
        }
      }
    } else if (h.kind === 'knife') {
      if (h.phase === 'warn') {
        h.t -= dt;
        if (h.t <= 0) {
          h.phase = 'live';
          fresh.push(h);
        }
      } else {
        const px = h.x;
        const py = h.y;
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        h.spin += dt * 15;
        if (!turkey.hidden && segmentDistance(turkey.x, turkey.y, px, py, h.x, h.y) < h.r + turkey.radius - 6) {
          hits.push({ kind: 'knife', x: h.x, y: h.y });
          h.phase = 'dead';
        }
        if (h.x < ROOM.x - 100 || h.x > ROOM.x + ROOM.w + 100 || h.y < ROOM.y - 100 || h.y > ROOM.y + ROOM.h + 100) {
          h.phase = 'dead';
        }
      }
    } else if (h.kind === 'fire') {
      const cycle = (field.clock + h.offset) % h.period;
      const before = h.phase;
      if (cycle < h.warn) {
        h.phase = 'warn';
        h.power = cycle / h.warn;
      } else if (cycle < h.warn + h.onTime) {
        h.phase = 'on';
        h.power = 1;
      } else {
        h.phase = 'idle';
        h.power = 0;
      }
      if (before !== 'warn' && h.phase === 'warn') sounds.add('oven');
      if (before !== 'on' && h.phase === 'on') sounds.add('fireOn');
      if (h.phase === 'on' && !turkey.hidden && circleRect(turkey.x, turkey.y, turkey.radius + 3, h)) {
        hits.push({ kind: 'fire', x: turkey.x, y: turkey.y });
      }
    }
    if (h.phase === 'dead') field.list.splice(i, 1);
  }

  return { hits, bursts, sounds, fresh };
}
