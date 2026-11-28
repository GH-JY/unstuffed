// The farmer: patrols his route, sees through a lantern cone that props and walls block, chases what
// he sees, searches where he last saw it, and gives up after a few seconds. He can also be fooled by a
// gobble, hears a sprint close by, and flushes a turkey he watched hide.
import { FARMER, ROOM } from './config.js';
import { angleDelta, approachAngle, clamp } from './art.js';

export const STATE = {
  PATROL: 'patrol',
  SUSPICIOUS: 'suspicious',
  CHASE: 'chase',
  SEARCH: 'search',
};

export function createFarmer(stage, x, y, facing) {
  const tune = stage.farmer;
  return {
    x,
    y,
    facing,
    radius: FARMER.radius,
    home: { x, y },
    state: STATE.PATROL,
    waypoint: 0,
    wait: 0,
    target: null,
    searchOrigin: null,
    searchT: 0,
    searchTrail: [],
    trailT: 0,
    cornering: false,
    checkSpot: null,
    checkedSpot: false,
    flushSpot: null,
    flushing: false,
    flushPause: 0,
    spotT: 0,
    loseT: 0,
    bubble: '',
    bubbleT: 0,
    spottedT: 0,
    speed: tune.chaseSpeed,
    patrolSpeed: tune.patrolSpeed,
    chaseSpeed: tune.chaseSpeed,
    visionRange: tune.visionRange,
    visionHalf: tune.visionHalf,
    reaction: tune.reaction,
    searchTime: tune.searchTime,
    sweep: 0,
    stun: 0,
    moving: false,
    stepPhase: 0,
    name: tune.name,
  };
}

export function resetFarmer(f, stage, x, y, facing) {
  const fresh = createFarmer(stage, x, y, facing);
  Object.assign(f, fresh);
}

/* ------------------------------------------------------------------ vision geometry */

/** Does the segment (x1,y1)-(x2,y2) cross any of the rectangles? Used for walls and props. */
export function segmentBlocked(x1, y1, x2, y2, rects) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  for (let i = 0; i < rects.length; i += 1) {
    const r = rects[i];
    let t0 = 0;
    let t1 = 1;
    let ok = true;
    for (let axis = 0; axis < 2 && ok; axis += 1) {
      const p = axis === 0 ? x1 : y1;
      const d = axis === 0 ? dx : dy;
      const lo = axis === 0 ? r.x : r.y;
      const hi = axis === 0 ? r.x + r.w : r.y + r.h;
      if (Math.abs(d) < 1e-6) {
        if (p < lo || p > hi) ok = false;
      } else {
        let ta = (lo - p) / d;
        let tb = (hi - p) / d;
        if (ta > tb) [ta, tb] = [tb, ta];
        if (ta > t0) t0 = ta;
        if (tb < t1) t1 = tb;
        if (t0 > t1) ok = false;
      }
    }
    if (ok) return true;
  }
  return false;
}

/** The segment's first hit with any rectangle, as a distance along the ray; `range` when it hits none. */
function rayDistance(ox, oy, dx, dy, range, rects) {
  let nearest = range;
  for (let i = 0; i < rects.length; i += 1) {
    const r = rects[i];
    let t0 = 0;
    let t1 = nearest;
    let ok = true;
    for (let axis = 0; axis < 2 && ok; axis += 1) {
      const p = axis === 0 ? ox : oy;
      const d = axis === 0 ? dx : dy;
      const lo = axis === 0 ? r.x : r.y;
      const hi = axis === 0 ? r.x + r.w : r.y + r.h;
      if (Math.abs(d) < 1e-6) {
        if (p < lo || p > hi) ok = false;
      } else {
        let ta = (lo - p) / d;
        let tb = (hi - p) / d;
        if (ta > tb) [ta, tb] = [tb, ta];
        if (ta > t0) t0 = ta;
        if (tb < t1) t1 = tb;
        if (t0 > t1) ok = false;
      }
    }
    if (ok && t0 > 0.05 && t0 < nearest) nearest = t0;
  }
  return nearest;
}

export function canSee(f, turkey, rects) {
  if (turkey.hidden) return false;
  const dx = turkey.x - f.x;
  const dy = turkey.y - f.y;
  const dist = Math.hypot(dx, dy);
  if (dist > f.visionRange) return false;
  if (Math.abs(angleDelta(f.facing, Math.atan2(dy, dx))) > f.visionHalf) return false;
  return !segmentBlocked(f.x, f.y, turkey.x, turkey.y, rects);
}

/** The visible cone as a polygon, its rays stopped by props and walls. */
export function visionCone(f, rects, rays = 46) {
  const points = [{ x: f.x, y: f.y }];
  for (let i = 0; i <= rays; i += 1) {
    const angle = f.facing - f.visionHalf + (f.visionHalf * 2 * i) / rays;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const dist = rayDistance(f.x, f.y, dx, dy, f.visionRange, rects);
    points.push({ x: f.x + dx * dist, y: f.y + dy * dist });
  }
  return points;
}

/* ------------------------------------------------------------------ behaviour */

function setBubble(f, mark, seconds) {
  f.bubble = mark;
  f.bubbleT = seconds;
}

function enterSearch(f, x, y, duration) {
  f.state = STATE.SEARCH;
  f.target = { x, y };
  f.searchOrigin = { x, y };
  f.searchT = duration;
  f.checkedSpot = false;
  f.checkSpot = null;
  f.flushSpot = null;
  f.flushing = false;
  f.searchTrail = [{ x, y, age: 0 }];
  f.trailT = 0;
  f.cornering = false;
}

function nearestWaypoint(f, route) {
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < route.length; i += 1) {
    const d = Math.hypot(route[i][0] - f.x, route[i][1] - f.y);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return best;
}

/**
 * Advance the farmer. `ctx` carries { rects, route, hides, move(dx,dy), turkey, rng, noise } and the
 * return value reports moments the world turns into sound and UI: spotted, lost, flushed, reachedSpot.
 */
export function updateFarmer(f, turkey, dt, ctx) {
  const out = { spotted: false, lost: false, flushed: false, sawPlayer: false, flushedSpot: null, checkedSpot: null };
  f.bubbleT = Math.max(0, f.bubbleT - dt);
  if (f.bubbleT === 0) f.bubble = '';
  f.spottedT = Math.max(0, f.spottedT - dt);
  f.flushPause = Math.max(0, f.flushPause - dt);
  f.cornering = false;
  f.trailT += dt;
  for (const step of f.searchTrail) step.age += dt;
  while (f.searchTrail.length > 0 && f.searchTrail[0].age > 3.4) f.searchTrail.shift();
  if (f.state === STATE.SEARCH && f.trailT > 0.16) {
    f.trailT = 0;
    const last = f.searchTrail[f.searchTrail.length - 1];
    if (!last || Math.hypot(f.x - last.x, f.y - last.y) > 10) {
      f.searchTrail.push({ x: f.x, y: f.y, age: 0 });
      if (f.searchTrail.length > 46) f.searchTrail.shift();
    }
  }

  const dist = Math.hypot(turkey.x - f.x, turkey.y - f.y);
  const sees = canSee(f, turkey, ctx.rects);
  out.sawPlayer = sees;
  if (sees) {
    f.lastSeen = { x: turkey.x, y: turkey.y };
    f.loseT = 0;
  }

  // Noticing: a short reaction beat, then the chase.
  if (sees && f.state !== STATE.CHASE) {
    f.spotT += dt;
    if (f.state === STATE.PATROL || f.state === STATE.SEARCH) {
      f.facing = approachAngle(f.facing, Math.atan2(turkey.y - f.y, turkey.x - f.x), FARMER.turnRate * dt);
    }
    if (f.spotT >= f.reaction) {
      f.state = STATE.CHASE;
      f.spotT = 0;
      f.searchOrigin = null;
      f.searchTrail = [];
      setBubble(f, '!', 1.1);
      out.spotted = true;
    }
  } else if (!sees) {
    f.spotT = Math.max(0, f.spotT - dt * 1.6);
  }

  // Hearing: a sprint nearby while he is calm is worth checking out.
  if (
    f.state === STATE.PATROL &&
    !turkey.hidden &&
    turkey.sprinting &&
    dist < FARMER.hearSprint &&
    !sees
  ) {
    f.state = STATE.SUSPICIOUS;
    f.target = { x: turkey.x, y: turkey.y };
    f.searchT = 0.5;
    setBubble(f, '?', 1.1);
    f.facing = Math.atan2(turkey.y - f.y, turkey.x - f.x);
  }

  let speed = 0;
  let moveX = 0;
  let moveY = 0;

  if (f.state === STATE.CHASE) {
    if (sees) {
      f.target = { x: turkey.x, y: turkey.y };
      f.loseT = 0;
    } else {
      f.loseT += dt;
      if (f.loseT > FARMER.loseSight) {
        const spot = f.lastSeen ?? { x: turkey.x, y: turkey.y };
        enterSearch(f, spot.x, spot.y, f.searchTime);
        setBubble(f, '?', 1.4);
        out.lost = true;
      }
    }
    if (f.state === STATE.CHASE && f.target) {
      // Cornering: if the bird is pinned between him and the way out, he cuts toward the exit
      // side of it rather than running straight at it, so the last stretch has to be earned.
      const aim = sees && ctx.exit ? cornerTarget(f, turkey, ctx.exit) : { x: f.target.x, y: f.target.y, cornering: false };
      f.cornering = aim.cornering;
      speed = f.chaseSpeed;
      moveX = aim.x - f.x;
      moveY = aim.y - f.y;
      f.facing = approachAngle(f.facing, Math.atan2(moveY, moveX), FARMER.turnRate * dt);
    }
  } else if (f.state === STATE.SUSPICIOUS) {
    if (f.target) {
      f.facing = approachAngle(f.facing, Math.atan2(f.target.y - f.y, f.target.x - f.x), FARMER.turnRate * dt);
    }
    f.searchT -= dt;
    if (f.searchT <= 0) {
      const spot = f.target ?? { x: f.x, y: f.y };
      enterSearch(f, spot.x, spot.y, f.searchTime);
    }
  } else if (f.state === STATE.SEARCH) {
    const searchMove = updateSearch(f, dt, ctx, out);
    speed = searchMove.speed;
    moveX = searchMove.moveX;
    moveY = searchMove.moveY;
  } else {
    // Patrol: a loop of waypoints with a pause and a scan at each.
    const route = ctx.route;
    const point = route[f.waypoint % route.length];
    const d = Math.hypot(point[0] - f.x, point[1] - f.y);
    if (f.wait > 0) {
      f.wait -= dt;
      f.sweep += dt * 1.4;
      f.facing += Math.sin(f.sweep * 2) * 0.6 * dt;
    } else if (d < 14) {
      f.wait = 0.8;
      f.waypoint = (f.waypoint + 1) % route.length;
    } else {
      speed = f.patrolSpeed;
      moveX = point[0] - f.x;
      moveY = point[1] - f.y;
      f.facing = approachAngle(f.facing, Math.atan2(moveY, moveX), FARMER.turnRate * dt);
    }
  }

  if (f.stun > 0) {
    f.stun -= dt;
    speed = 0;
  }

  const len = Math.hypot(moveX, moveY);
  f.moving = speed > 0 && len > 0.001;
  if (f.moving) {
    const stepX = (moveX / len) * speed * dt;
    const stepY = (moveY / len) * speed * dt;
    ctx.move(f, stepX, stepY);
    f.stepPhase += dt * (f.state === STATE.CHASE ? 13 : 7);
  }
  f.x = clamp(f.x, ROOM.x + f.radius, ROOM.x + ROOM.w - f.radius);
  f.y = clamp(f.y, ROOM.y + f.radius + 6, ROOM.y + ROOM.h - f.radius);

  return out;
}

/**
 * Searching: walk to the last-seen spot, sweep the lantern slowly across the floor, poke one
 * nearby hiding place, and give up after a few seconds. The slow sweep and the trodden trail are
 * what make the search readable at a glance.
 */
export function updateSearch(f, dt, ctx, out) {
  const move = { speed: 0, moveX: 0, moveY: 0 };
  f.searchT -= dt;
  if (f.flushSpot) {
    // He watched the turkey duck behind this prop: walk over and flush it out.
    const spot = f.flushSpot;
    const d = Math.hypot(spot.peekX - f.x, spot.peekY - f.y);
    if (d > 26) {
      move.speed = f.chaseSpeed * 0.9;
      move.moveX = spot.peekX - f.x;
      move.moveY = spot.peekY - f.y;
      f.facing = approachAngle(f.facing, Math.atan2(move.moveY, move.moveX), FARMER.turnRate * dt);
    } else if (!f.flushing) {
      f.flushing = true;
      f.flushPause = FARMER.flushPause;
      setBubble(f, '!', 1.0);
    } else if (f.flushPause <= 0) {
      out.flushed = true;
      out.flushedSpot = spot;
      f.flushSpot = null;
      f.flushing = false;
      f.target = { x: spot.peekX, y: spot.peekY };
      f.searchT = Math.max(f.searchT, 1.4);
      setBubble(f, '!', 0.9);
    }
    f.searchT = Math.max(f.searchT, 1.2);
  } else if (f.target && Math.hypot(f.target.x - f.x, f.target.y - f.y) > 16 && f.searchT > 0.4) {
    move.speed = f.patrolSpeed * 1.5;
    move.moveX = f.target.x - f.x;
    move.moveY = f.target.y - f.y;
    f.facing = approachAngle(f.facing, Math.atan2(move.moveY, move.moveX), FARMER.turnRate * dt);
  } else {
    // Sweep the area: a slow, wide lantern pass, one hiding place poked, then give up.
    f.sweep += dt * 1.05;
    const want = (f.target ? Math.atan2(f.target.y - f.y, f.target.x - f.x) : f.facing) + Math.sin(f.sweep * 1.8) * 1.2;
    f.facing = approachAngle(f.facing, want, 1.5 * dt);
    if (!f.checkSpot && !f.checkedSpot) {
      let best = null;
      let bestD = 150;
      for (const spot of ctx.hides) {
        const d = Math.hypot(spot.peekX - f.x, spot.peekY - f.y);
        if (d < bestD) {
          bestD = d;
          best = spot;
        }
      }
      if (best) {
        f.checkSpot = best;
        f.checkedSpot = true;
      }
    }
    if (f.checkSpot) {
      const d = Math.hypot(f.checkSpot.peekX - f.x, f.checkSpot.peekY - f.y);
      if (d > 26) {
        move.speed = f.patrolSpeed * 1.4;
        move.moveX = f.checkSpot.peekX - f.x;
        move.moveY = f.checkSpot.peekY - f.y;
        f.facing = approachAngle(f.facing, Math.atan2(move.moveY, move.moveX), FARMER.turnRate * dt);
      } else {
        out.checkedSpot = f.checkSpot;
        f.checkSpot = null;
      }
    }
    if (f.searchT <= 0) {
      f.state = STATE.PATROL;
      f.target = null;
      f.searchOrigin = null;
      f.searchTrail = [];
      f.checkSpot = null;
      f.waypoint = nearestWaypoint(f, ctx.route);
      f.wait = 0.4;
      f.bubble = '';
    }
  }
  return move;
}

/**
 * Chase aim point. When the bird sits between the farmer and the exit and is roughly on the exit
 * line, he aims a little past it toward the exit instead of straight at it: a fair cornering cut
 * (the lead is capped) rather than a teleport or a speed cheat.
 */
export function cornerTarget(f, turkey, exit) {
  if (!exit) return { x: turkey.x, y: turkey.y, cornering: false };
  const dx = turkey.x - f.x;
  const dy = turkey.y - f.y;
  const dist = Math.hypot(dx, dy);
  const ex = exit.x - turkey.x;
  const ey = exit.y - turkey.y;
  const exitDist = Math.hypot(ex, ey);
  if (dist < 34 || dist > 340 || exitDist < 80) return { x: turkey.x, y: turkey.y, cornering: false };
  if (Math.abs(angleDelta(Math.atan2(dy, dx), Math.atan2(ey, ex))) > FARMER.cornerAngle) {
    return { x: turkey.x, y: turkey.y, cornering: false };
  }
  const lead = Math.min(FARMER.cornerLead, 16 + dist * 0.16);
  return { x: turkey.x + (ex / exitDist) * lead, y: turkey.y + (ey / exitDist) * lead, cornering: true };
}

/** A gobble from across the room: he stops, looks, and goes to check it (never mid-chase). */
export function lureFarmer(f, x, y) {
  if (f.state === STATE.CHASE) return false;
  f.state = STATE.SUSPICIOUS;
  f.target = { x, y };
  f.searchT = 0.55;
  f.spotT = 0;
  setBubble(f, '?', 1.3);
  return true;
}

/** Sent after a successful flush: the farmer gives chase from where he stands. */
export function startChase(f, x, y) {
  f.state = STATE.CHASE;
  f.target = { x, y };
  f.searchT = 0;
  f.flushSpot = null;
  f.flushing = false;
  f.searchOrigin = null;
  f.searchTrail = [];
  f.stun = 0.5;
  f.loseT = 0;
  setBubble(f, '!', 1.1);
}

/** The turkey ducked while this farmer had eyes on it: note the prop, so he comes to flush it. */
export function markFlush(f, spot) {
  if (f.state !== STATE.CHASE) return false;
  f.state = STATE.SEARCH;
  f.target = { x: spot.peekX, y: spot.peekY };
  f.searchOrigin = { x: spot.peekX, y: spot.peekY };
  f.flushSpot = spot;
  f.flushing = false;
  f.cornering = false;
  f.searchTrail = [{ x: spot.peekX, y: spot.peekY, age: 0 }];
  f.trailT = 0;
  f.searchT = Math.max(2.2, f.searchTime);
  f.loseT = 0;
  setBubble(f, '!', 1.2);
  return true;
}

