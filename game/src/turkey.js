// The turkey: walking, sprinting on a limited stamina bar, hopping over low hazards, and holding
// still while hidden. The world owns collisions and hiding spots; this file owns the bird's body.
import { PLAYER, ROOM } from './config.js';
import { approachAngle, clamp } from './art.js';

export function createTurkey(x, y) {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    facing: -Math.PI / 2,
    radius: PLAYER.radius,
    z: 0,
    hopT: 0,
    hopCooldown: 0,
    stamina: PLAYER.staminaMax,
    staminaIdle: 0,
    sprinting: false,
    moving: false,
    invuln: 0,
    hidden: false,
    hideSpot: null,
    peeking: false,
    stepPhase: 0,
  };
}

export function resetTurkey(t, x, y) {
  t.x = x;
  t.y = y;
  t.vx = 0;
  t.vy = 0;
  t.facing = -Math.PI / 2;
  t.z = 0;
  t.hopT = 0;
  t.hopCooldown = 0;
  t.stamina = PLAYER.staminaMax;
  t.staminaIdle = 0;
  t.sprinting = false;
  t.moving = false;
  t.invuln = 0;
  t.hidden = false;
  t.hideSpot = null;
  t.peeking = false;
}

/** True while the bird is high enough for a rolling pumpkin or a sliding chair to pass under it. */
export function isAirborne(t) {
  return t.z > 7;
}

/**
 * Advance the bird by one step. `cmd` is { mx, my, sprint, hop } from the keyboard. Returns flags:
 * hopStarted, so the world can puff dust and play the sound.
 */
export function updateTurkey(t, cmd, dt) {
  const flags = { hopStarted: false };
  t.invuln = Math.max(0, t.invuln - dt);
  t.hopCooldown = Math.max(0, t.hopCooldown - dt);

  if (t.hopT > 0) {
    t.hopT = Math.max(0, t.hopT - dt);
    const phase = 1 - t.hopT / PLAYER.hopTime;
    t.z = Math.sin(phase * Math.PI) * PLAYER.hopHeight;
    if (t.hopT === 0) {
      t.z = 0;
      t.hopCooldown = PLAYER.hopCooldown;
    }
  } else {
    t.z = 0;
  }

  if (t.hidden) {
    t.moving = false;
    t.sprinting = false;
    t.vx = 0;
    t.vy = 0;
    t.stamina = Math.min(PLAYER.staminaMax, t.stamina + PLAYER.staminaRegen * 1.6 * dt);
    return flags;
  }

  const wantsMove = cmd.mx !== 0 || cmd.my !== 0;
  const canSprint = cmd.sprint && t.stamina > 0 && wantsMove;
  const speed = canSprint ? PLAYER.sprint : PLAYER.walk;
  const targetVx = cmd.mx * speed;
  const targetVy = cmd.my * speed;
  const blend = Math.min(1, dt * (wantsMove ? 14 : 18));
  t.vx += (targetVx - t.vx) * blend;
  t.vy += (targetVy - t.vy) * blend;
  if (Math.abs(t.vx) < 2) t.vx = 0;
  if (Math.abs(t.vy) < 2) t.vy = 0;

  t.sprinting = canSprint;
  if (canSprint) {
    t.stamina = Math.max(0, t.stamina - PLAYER.staminaDrain * dt);
    t.staminaIdle = 0;
  } else {
    t.staminaIdle += dt;
    if (t.staminaIdle > PLAYER.staminaDelay) {
      t.stamina = Math.min(PLAYER.staminaMax, t.stamina + PLAYER.staminaRegen * dt);
    }
  }

  t.moving = Math.hypot(t.vx, t.vy) > 24;
  if (wantsMove) {
    const wanted = Math.atan2(cmd.my, cmd.mx);
    t.facing = approachAngle(t.facing, wanted, PLAYER.turnRate * dt);
  }
  if (t.moving) t.stepPhase += dt * (t.sprinting ? 16 : 10);

  if (cmd.hop && t.hopT === 0 && t.hopCooldown === 0) {
    t.hopT = PLAYER.hopTime;
    t.z = 1;
    flags.hopStarted = true;
  }

  t.x += t.vx * dt;
  t.y += t.vy * dt;
  t.x = clamp(t.x, ROOM.x + t.radius, ROOM.x + ROOM.w - t.radius);
  t.y = clamp(t.y, ROOM.y + t.radius + 6, ROOM.y + ROOM.h - t.radius);
  return flags;
}
