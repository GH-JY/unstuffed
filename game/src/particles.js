// Feathers, dust, sparks, pot shards and confetti: short-lived bits that sell every hit, hop and
// pickup. They are pure decoration; the rules never read them.
import { C, TAU, circle, ellipse } from './art.js';

const CAP = 360;

export function createParticles() {
  return [];
}

function add(list, particle) {
  if (list.length >= CAP) list.shift();
  list.push(particle);
}

export function emitFeathers(list, x, y, count, rng) {
  for (let i = 0; i < count; i += 1) {
    const angle = rng.range(0, TAU);
    const speed = rng.range(40, 190);
    add(list, {
      kind: 'feather',
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      life: rng.range(0.6, 1.2),
      maxLife: 1.2,
      size: rng.range(4, 8),
      rot: angle,
      vr: rng.range(-8, 8),
      color: rng.next() < 0.5 ? C.rust : C.cream,
      grav: 120,
    });
  }
}

export function emitDust(list, x, y, count, rng) {
  for (let i = 0; i < count; i += 1) {
    const angle = rng.range(0, TAU);
    const speed = rng.range(10, 60);
    add(list, {
      kind: 'dust',
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed * 0.5,
      life: rng.range(0.3, 0.6),
      maxLife: 0.6,
      size: rng.range(5, 12),
      color: C.cream,
      grav: -10,
    });
  }
}

export function emitSparkles(list, x, y, count, rng, color = C.gold) {
  for (let i = 0; i < count; i += 1) {
    const angle = rng.range(0, TAU);
    const speed = rng.range(60, 200);
    add(list, {
      kind: 'spark',
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: rng.range(0.3, 0.75),
      maxLife: 0.75,
      size: rng.range(2, 4.5),
      color,
      grav: 220,
    });
  }
}

export function emitShards(list, x, y, count, rng) {
  for (let i = 0; i < count; i += 1) {
    const angle = rng.range(0, TAU);
    const speed = rng.range(80, 260);
    add(list, {
      kind: 'shard',
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 70,
      life: rng.range(0.35, 0.8),
      maxLife: 0.8,
      size: rng.range(3, 7),
      rot: angle,
      vr: rng.range(-12, 12),
      color: i % 3 === 0 ? C.steel : '#4a4a48',
      grav: 320,
    });
  }
}

export function emitRing(list, x, y, color = C.gold, size = 18) {
  add(list, {
    kind: 'ring',
    x, y,
    vx: 0,
    vy: 0,
    life: 0.5,
    maxLife: 0.5,
    size,
    color,
    grav: 0,
  });
}

export function emitConfetti(list, x, y, count, rng) {
  const colors = [C.rust, C.gold, C.olive, C.cream, C.ochre];
  for (let i = 0; i < count; i += 1) {
    const angle = rng.range(-Math.PI, 0);
    const speed = rng.range(120, 340);
    add(list, {
      kind: 'confetti',
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: rng.range(1.2, 2.2),
      maxLife: 2.2,
      size: rng.range(4, 8),
      rot: rng.range(0, TAU),
      vr: rng.range(-9, 9),
      color: rng.pick(colors),
      grav: 200,
    });
  }
}

export function updateParticles(list, dt) {
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const p = list[i];
    p.life -= dt;
    if (p.life <= 0) {
      list.splice(i, 1);
      continue;
    }
    p.vy += p.grav * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.vr) p.rot += p.vr * dt;
    if (p.kind === 'feather') {
      p.vx *= 1 - dt * 2.2;
      p.vy = Math.max(p.vy, 40);
    }
    if (p.kind === 'confetti') p.vx *= 1 - dt * 0.6;
  }
}

export function drawParticles(ctx, list) {
  for (let i = 0; i < list.length; i += 1) {
    const p = list[i];
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (p.kind === 'feather') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ellipse(ctx, 0, 0, p.size, p.size * 0.42);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-p.size, 0);
      ctx.lineTo(p.size, 0);
      ctx.stroke();
    } else if (p.kind === 'dust') {
      circle(ctx, p.x, p.y, p.size * (1.6 - alpha * 0.6));
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha * 0.4;
      ctx.fill();
    } else if (p.kind === 'spark') {
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.atan2(p.vy, p.vx));
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size, -p.size * 0.4, p.size * 2.4, p.size * 0.8);
    } else if (p.kind === 'shard') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.beginPath();
      ctx.moveTo(-p.size, 0);
      ctx.lineTo(p.size * 0.6, -p.size * 0.7);
      ctx.lineTo(p.size, p.size * 0.5);
      ctx.closePath();
      ctx.fillStyle = p.color;
      ctx.fill();
    } else if (p.kind === 'ring') {
      const grow = 1 + (1 - alpha) * 3;
      circle(ctx, p.x, p.y, p.size * grow);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3 * alpha;
      ctx.stroke();
    } else {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
    }
    ctx.restore();
  }
}
