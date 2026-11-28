// Paints a frame of the world: the three floors, every prop, the hazards and their telegraphs, the
// lantern cone, the two characters, particles, the hint bar and the stage banner. No rules live here.
import {
  C, clamp, drawCorn, drawPumpkin, drawHayBale, drawBush, drawTable, drawCounter, drawCrate,
  drawStove, drawChair, drawPot, drawKnife, drawDoor, drawTurkey, drawTurkeyPeek, drawFarmer,
  drawBubble, drawTrough, drawWallPartition, drawFireplace, drawSofa, drawFridge, fillRR, rr,
  fillCircle, circle, ellipse,
} from './art.js';
import { ROOM } from './config.js';
import { visionCone, STATE } from './farmer.js';
import { drawParticles } from './particles.js';

/* ------------------------------------------------------------------------- room */

function drawOutside(ctx) {
  ctx.fillStyle = '#1b110b';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.strokeStyle = C.ochre;
  ctx.lineWidth = 2;
  for (let i = -20; i < 40; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 44, 0);
    ctx.lineTo(i * 44 + 300, 720);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGrass(ctx, stage, time) {
  ctx.fillStyle = '#8f9149';
  ctx.fillRect(ROOM.x, ROOM.y, ROOM.w, ROOM.h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(ROOM.x, ROOM.y, ROOM.w, ROOM.h);
  ctx.clip();

  for (let y = ROOM.y; y < ROOM.y + ROOM.h; y += 72) {
    ctx.fillStyle = 'rgba(117,122,58,0.22)';
    ctx.fillRect(ROOM.x, y, ROOM.w, 34);
  }
  const lanes = stage.def.pumpkins ? stage.def.pumpkins.lanes : [];
  for (const lane of lanes) {
    ctx.fillStyle = 'rgba(101,67,42,0.14)';
    ctx.fillRect(lane - 28, ROOM.y, 56, ROOM.h);
    ctx.strokeStyle = 'rgba(101,67,42,0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lane - 16, ROOM.y);
    ctx.bezierCurveTo(lane - 24, ROOM.y + 180, lane - 8, ROOM.y + 380, lane - 18, ROOM.y + ROOM.h);
    ctx.moveTo(lane + 16, ROOM.y);
    ctx.bezierCurveTo(lane + 26, ROOM.y + 200, lane + 10, ROOM.y + 400, lane + 20, ROOM.y + ROOM.h);
    ctx.stroke();
  }

  const decor = stage.def.decor ?? {};
  for (const [x, y] of decor.tufts ?? []) {
    ctx.strokeStyle = C.oliveDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 5, y);
    ctx.lineTo(x - 8, y - 9);
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 12);
    ctx.moveTo(x + 5, y);
    ctx.lineTo(x + 8, y - 8);
    ctx.stroke();
  }
  for (const [x, y] of decor.flowers ?? []) {
    const sway = Math.sin(time * 1.6 + x) * 1.5;
    ctx.strokeStyle = C.oliveDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.lineTo(x + sway, y - 4);
    ctx.stroke();
    fillCircle(ctx, x + sway, y - 6, 4.5, C.gold);
    fillCircle(ctx, x + sway, y - 6, 2, C.rustDark);
  }
  for (let i = 0; i < 90; i += 1) {
    const x = ROOM.x + ((i * 997) % ROOM.w);
    const y = ROOM.y + ((i * 613) % ROOM.h);
    const r = 1.2 + (i % 3) * 0.7;
    ctx.fillStyle = i % 4 === 0 ? 'rgba(245,231,201,0.16)' : 'rgba(60,70,32,0.16)';
    ctx.fillRect(x, y, r, r * 2.4);
  }

  // The fence at the top of the yard.
  ctx.strokeStyle = C.woodDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(ROOM.x + 10, ROOM.y + 22);
  ctx.lineTo(ROOM.x + ROOM.w - 10, ROOM.y + 22);
  ctx.moveTo(ROOM.x + 10, ROOM.y + 44);
  ctx.lineTo(ROOM.x + ROOM.w - 10, ROOM.y + 42);
  ctx.stroke();
  for (let x = ROOM.x + 26; x < ROOM.x + ROOM.w - 20; x += 92) {
    fillRR(ctx, x, ROOM.y + 8, 10, 44, 3, C.wood);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.8;
    rr(ctx, x, ROOM.y + 8, 10, 44, 3);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWood(ctx, stage, time) {
  ctx.fillStyle = '#6b4224';
  ctx.fillRect(ROOM.x, ROOM.y, ROOM.w, ROOM.h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(ROOM.x, ROOM.y, ROOM.w, ROOM.h);
  ctx.clip();
  const rows = [ '#7a4d2b', '#744828', '#6e4425' ];
  for (let y = ROOM.y, i = 0; y < ROOM.y + ROOM.h; y += 58, i += 1) {
    ctx.fillStyle = rows[i % rows.length];
    ctx.fillRect(ROOM.x, y, ROOM.w, 58);
    ctx.strokeStyle = 'rgba(43,26,18,0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROOM.x, y + 58);
    ctx.lineTo(ROOM.x + ROOM.w, y + 58);
    ctx.stroke();
    for (let k = 0; k < 3; k += 1) {
      const kx = ROOM.x + ((i * 311 + k * 421) % ROOM.w);
      ellipse(ctx, kx, y + 26 + (k % 2) * 12, 7, 2.5);
      ctx.strokeStyle = 'rgba(43,26,18,0.35)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  const decor = stage.def.decor ?? {};
  if (decor.rug) {
    const { x, y, w, h } = decor.rug;
    fillRR(ctx, x - 8, y - 8, w + 16, h + 16, 22, C.creamDark);
    fillRR(ctx, x, y, w, h, 18, C.rust);
    ctx.strokeStyle = C.cream;
    ctx.lineWidth = 3;
    rr(ctx, x + 12, y + 12, w - 24, h - 24, 12);
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    rr(ctx, x, y, w, h, 18);
    ctx.clip();
    ctx.strokeStyle = 'rgba(245,231,201,0.22)';
    ctx.lineWidth = 2;
    for (let d = -h; d < w; d += 34) {
      ctx.beginPath();
      ctx.moveTo(x + d, y);
      ctx.lineTo(x + d + h, y + h);
      ctx.stroke();
    }
    ctx.restore();
  }
  for (const [x, y] of decor.windows ?? []) {
    const glow = 0.16 + 0.05 * Math.sin(time * 1.3 + x);
    fillRR(ctx, x - 4, y - 4, 56, 66, 5, C.woodDark);
    fillRR(ctx, x, y, 48, 58, 3, '#e5b973');
    ctx.save();
    ctx.globalAlpha = glow;
    fillCircle(ctx, x + 24, y + 29, 40, C.gold);
    ctx.restore();
    ctx.strokeStyle = C.woodDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 24, y + 2);
    ctx.lineTo(x + 24, y + 56);
    ctx.moveTo(x + 2, y + 29);
    ctx.lineTo(x + 46, y + 29);
    ctx.stroke();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    rr(ctx, x, y, 48, 58, 3);
    ctx.stroke();
  }
  ctx.restore();
}

function drawChecker(ctx, stage, time) {
  const tile = 64;
  for (let row = 0; row * tile < ROOM.h + tile; row += 1) {
    for (let col = 0; col * tile < ROOM.w + tile; col += 1) {
      const x = ROOM.x + col * tile;
      const y = ROOM.y + row * tile;
      ctx.fillStyle = (row + col) % 2 === 0 ? '#efe0bd' : '#b7b184';
      ctx.fillRect(x, y, Math.min(tile, ROOM.x + ROOM.w - x), Math.min(tile, ROOM.y + ROOM.h - y));
    }
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(ROOM.x, ROOM.y, ROOM.w, ROOM.h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(43,26,18,0.16)';
  ctx.lineWidth = 1.5;
  for (let x = ROOM.x; x < ROOM.x + ROOM.w; x += tile) {
    ctx.beginPath();
    ctx.moveTo(x, ROOM.y);
    ctx.lineTo(x, ROOM.y + ROOM.h);
    ctx.stroke();
  }
  for (let y = ROOM.y; y < ROOM.y + ROOM.h; y += tile) {
    ctx.beginPath();
    ctx.moveTo(ROOM.x, y);
    ctx.lineTo(ROOM.x + ROOM.w, y);
    ctx.stroke();
  }
  const warm = ctx.createRadialGradient(760, 470, 60, 760, 470, 620);
  warm.addColorStop(0, 'rgba(233,185,78,0.14)');
  warm.addColorStop(1, 'rgba(233,185,78,0)');
  ctx.fillStyle = warm;
  ctx.fillRect(ROOM.x, ROOM.y, ROOM.w, ROOM.h);
  const decor = stage.def.decor ?? {};
  for (const [x, y] of decor.hangingPots ?? []) {
    const sway = Math.sin(time * 1.2 + x * 0.05) * 2;
    ctx.strokeStyle = C.steelDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, ROOM.y);
    ctx.lineTo(x + sway, y - 14);
    ctx.stroke();
    drawPot(ctx, x + sway, y, 12, 1);
  }
  ctx.restore();
}

function drawFloor(ctx, stage, time) {
  if (stage.def.floor === 'wood') drawWood(ctx, stage, time);
  else if (stage.def.floor === 'checker') drawChecker(ctx, stage, time);
  else drawGrass(ctx, stage, time);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 10;
  ctx.strokeRect(ROOM.x - 5, ROOM.y - 5, ROOM.w + 10, ROOM.h + 10);
  ctx.strokeStyle = C.woodDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(ROOM.x + 1.5, ROOM.y + 1.5, ROOM.w - 3, ROOM.h - 3);
}

/* ------------------------------------------------------------------------- props */

function stoveGlow(state, jet) {
  let best = 0.08;
  for (const fire of state.hazards.list) {
    if (fire.kind !== 'fire' || fire.jet !== jet) continue;
    const glow = fire.phase === 'on' ? 1 : fire.phase === 'warn' ? 0.25 + fire.power * 0.6 : 0.08;
    if (glow > best) best = glow;
  }
  return best;
}

function drawProps(ctx, state, time) {
  const stage = state.stage;
  const props = [...stage.solids, ...stage.hides].sort((a, b) => a.y - b.y);
  for (const prop of props) {
    switch (prop.kind) {
      case 'crate':
        drawCrate(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'trough':
        drawTrough(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'wall':
        drawWallPartition(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'fireplace':
        drawFireplace(ctx, prop.x, prop.y, prop.w, prop.h, time);
        break;
      case 'sofa':
        drawSofa(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'stove':
        drawStove(ctx, prop.x, prop.y, prop.w, prop.h, stoveGlow(state, prop.jet));
        break;
      case 'fridge':
        drawFridge(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'hay':
        drawHayBale(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'bush':
        drawBush(ctx, prop.x, prop.y, prop.w, prop.h, time);
        break;
      case 'table':
        drawTable(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'counter':
        drawCounter(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      default:
        break;
    }
  }
}

/* ------------------------------------------------------------------------- hazards */

function warnBadge(ctx, x, y, time, scale = 1) {
  const bob = Math.sin(time * 9) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(0, -15);
  ctx.lineTo(14, 11);
  ctx.lineTo(-14, 11);
  ctx.closePath();
  ctx.fillStyle = C.gold;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.font = '900 17px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', 0, 3);
  ctx.restore();
}

function drawPumpkinHazard(ctx, h, time) {
  if (h.phase === 'warn') {
    ctx.save();
    ctx.globalAlpha = 0.55;
    drawPumpkin(ctx, h.lane, ROOM.y + 30, h.r, Math.sin(time * 8) * 0.2);
    ctx.restore();
    warnBadge(ctx, h.lane, ROOM.y + 76, time, 0.9);
    return;
  }
  ctx.save();
  ctx.strokeStyle = 'rgba(245,231,201,0.3)';
  ctx.lineWidth = 3;
  for (const off of [-10, 9]) {
    ctx.beginPath();
    ctx.moveTo(h.x + off, h.y - h.r - 2);
    ctx.lineTo(h.x + off * 0.6, h.y - h.r - 24);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.25;
  ellipse(ctx, h.x, h.y + h.r + 6, h.r * 0.9, 6);
  ctx.fillStyle = C.ochre;
  ctx.fill();
  ctx.restore();
  drawPumpkin(ctx, h.x, h.y, h.r, h.spin);
}

function drawChairHazard(ctx, h, time) {
  if (h.phase === 'warn') {
    const fromLeft = h.vx > 0;
    const x = fromLeft ? ROOM.x + 44 : ROOM.x + ROOM.w - 44;
    ctx.save();
    ctx.globalAlpha = 0.6 + 0.25 * Math.sin(time * 10);
    drawChair(ctx, x, h.y, 0);
    ctx.restore();
    warnBadge(ctx, x, h.y - 48, time, 0.85);
    ctx.strokeStyle = 'rgba(194,59,42,0.55)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    const dir = fromLeft ? 1 : -1;
    ctx.moveTo(x + 26 * dir, h.y - 16);
    ctx.lineTo(x + 66 * dir, h.y - 16);
    ctx.moveTo(x + 26 * dir, h.y + 16);
    ctx.lineTo(x + 66 * dir, h.y + 16);
    ctx.stroke();
    ctx.setLineDash([]);
    return;
  }
  drawChair(ctx, h.x, h.y, h.spin);
}

function drawPotHazard(ctx, h, time) {
  if (h.phase === 'warn') {
    const p = 1 - h.t / h.warn;
    ctx.save();
    ctx.strokeStyle = `rgba(194,59,42,${0.35 + p * 0.5})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 7]);
    ellipse(ctx, h.x, h.y, 20 + p * 24, 9 + p * 11);
    ctx.stroke();
    ctx.setLineDash([]);
    warnBadge(ctx, h.x, h.y - 46, time, 0.8 + p * 0.15);
    const hover = h.y - 168 + p * 128;
    drawPot(ctx, h.x, hover, h.r, 1);
    ctx.strokeStyle = 'rgba(43,26,18,0.2)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(h.x, hover + 20);
    ctx.lineTo(h.x, h.y - 8);
    ctx.stroke();
    ctx.restore();
    return;
  }
  const f = clamp(h.t / h.fall, 0, 1);
  drawPot(ctx, h.x, h.y - 44 * f, h.r, 1 + (1 - f) * 0.18);
}

function drawKnifeHazard(ctx, h, time) {
  if (h.phase === 'warn') {
    ctx.save();
    const len = 270;
    ctx.strokeStyle = `rgba(194,59,42,${0.4 + 0.25 * Math.sin(time * 12)})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([4, 10]);
    ctx.beginPath();
    ctx.moveTo(h.x + Math.cos(h.angle) * 16, h.y + Math.sin(h.angle) * 16);
    ctx.lineTo(h.x + Math.cos(h.angle) * len, h.y + Math.sin(h.angle) * len);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.75;
    drawKnife(ctx, h.x, h.y, h.angle, 1.35);
    ctx.restore();
    warnBadge(ctx, h.x + Math.cos(h.angle) * 40, h.y + Math.sin(h.angle) * 40 - 34, time, 0.8);
    return;
  }
  const dir = Math.atan2(h.vy, h.vx);
  const across = dir + Math.PI / 2;
  ctx.save();
  // Long speed lines: a dark pass first so they read on the pale checker, then a bright core.
  for (const [ink, width, length, base] of [['rgba(43,26,18,0.2)', 7, 34, 26], ['rgba(255,246,222,0.5)', 2.2, 24, 24]]) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = width;
    for (let i = 0; i < 4; i += 1) {
      const back = base + i * 17;
      const bx = h.x - Math.cos(dir) * back;
      const by = h.y - Math.sin(dir) * back;
      const spread = (i % 2 === 0 ? 1 : -1) * (4 + i * 1.5);
      ctx.beginPath();
      ctx.moveTo(bx + Math.cos(across) * spread, by + Math.sin(across) * spread);
      ctx.lineTo(bx - Math.cos(dir) * length + Math.cos(across) * spread * 0.4, by - Math.sin(dir) * length + Math.sin(across) * spread * 0.4);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 0.2;
  drawKnife(ctx, h.x - h.vx * 0.035, h.y - h.vy * 0.035, h.spin - 0.4, 1.3);
  ctx.globalAlpha = 0.1;
  drawKnife(ctx, h.x - h.vx * 0.07, h.y - h.vy * 0.07, h.spin - 0.8, 1.3);
  ctx.restore();
  drawKnife(ctx, h.x, h.y, h.spin, 1.45);
}

function flameTongue(ctx, x, y, len, wid, angle, color, alpha, outline = null) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(-wid / 2, 0);
  ctx.bezierCurveTo(-wid * 0.58, -len * 0.3, -wid * 0.3, -len * 0.74, 0, -len);
  ctx.bezierCurveTo(wid * 0.3, -len * 0.74, wid * 0.58, -len * 0.3, wid / 2, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  ctx.restore();
}

/** One oven jet: a short cast-iron burner erupting in three big, dark-edged tongues. */
function drawFireJet(ctx, h, time) {
  const horizontal = h.w >= h.h;
  ctx.save();

  // A warm puddle of light on the floor, laid down before the flames.
  if (h.phase === 'on' || h.phase === 'warn') {
    const warm = h.phase === 'on' ? 0.34 : 0.12 + clamp(h.power, 0, 1) * 0.2;
    const pool = ctx.createRadialGradient(
      h.x + h.w / 2, h.y + h.h / 2, 4,
      h.x + h.w / 2, h.y + h.h / 2, Math.max(h.w, h.h) * 1.05,
    );
    pool.addColorStop(0, `rgba(255,126,32,${warm})`);
    pool.addColorStop(0.55, `rgba(198,62,16,${warm * 0.4})`);
    pool.addColorStop(1, 'rgba(198,62,16,0)');
    fillCircle(ctx, h.x + h.w / 2, h.y + h.h / 2, Math.max(h.w, h.h) * 1.05, pool);
  }

  // Cast-iron burner tray, dark enough to separate the fire from the pale checker floor.
  const base = ctx.createLinearGradient(0, h.y, 0, h.y + h.h);
  base.addColorStop(0, '#463a31');
  base.addColorStop(0.5, '#241b16');
  base.addColorStop(1, '#14100d');
  fillRR(ctx, h.x, h.y, h.w, h.h, 7, base);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.4;
  rr(ctx, h.x, h.y, h.w, h.h, 7);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(245,225,196,0.28)';
  ctx.lineWidth = 1.6;
  rr(ctx, h.x + 4, h.y + 4, h.w - 8, h.h - 8, 4.5);
  ctx.stroke();

  // The hot slot the flames come out of.
  const slotY = h.y + h.h * 0.24;
  const slotH = h.h * 0.52;
  const lit = h.phase === 'on' ? 1 : h.phase === 'warn' ? 0.3 + clamp(h.power, 0, 1) * 0.55 : 0.14;
  fillRR(ctx, h.x + 7, slotY, h.w - 14, slotH, 4, `rgba(86,24,8,${0.55 + lit * 0.35})`);
  ctx.save();
  ctx.globalAlpha = lit;
  fillRR(ctx, h.x + 9, slotY + 2, h.w - 18, slotH - 4, 3, '#c8461a');
  fillRR(ctx, h.x + 12, slotY + slotH * 0.4, h.w - 24, slotH * 0.42, 2, '#f08a28');
  ctx.restore();

  // Bolted corners.
  for (const [fx, fy] of [[0.06, 0.16], [0.94, 0.16], [0.06, 0.86], [0.94, 0.86]]) {
    fillCircle(ctx, h.x + h.w * fx, h.y + h.h * fy, 1.8, 'rgba(223,228,232,0.5)');
  }

  if (h.phase === 'on') {
    ctx.save();
    // Flames leap well beyond the tray; only their bases stay inside its slot.
    ctx.beginPath();
    if (horizontal) ctx.rect(h.x - 26, h.y - 132, h.w + 52, h.h + 136);
    else ctx.rect(h.x - 132, h.y - 26, h.w + 136, h.h + 52);
    ctx.clip();
    if (horizontal) {
      const count = Math.max(3, Math.round(h.w / 34));
      for (let i = 0; i < count; i += 1) {
        const f = (i + 0.5) / count;
        const bx = h.x + f * h.w + Math.sin(time * 13 + i * 1.7) * 4;
        const by = h.y + h.h * 0.44;
        const len = h.h * (1.55 + 0.42 * Math.sin(time * 19 + i * 2.7)) + 22;
        const wid = Math.max(24, (h.w / count) * (1.3 + 0.22 * Math.sin(i * 1.7)));
        const tilt = Math.sin(time * 15 + i * 1.9) * 0.16;
        flameTongue(ctx, bx, by, len, wid, tilt, 'rgba(92,24,9,0.98)', 1, 'rgba(30,13,7,0.6)');
        flameTongue(ctx, bx, by, len * 0.78, wid * 0.66, tilt, 'rgba(198,56,14,0.98)', 1);
        flameTongue(ctx, bx, by, len * 0.55, wid * 0.42, tilt, 'rgba(246,142,30,0.98)', 1);
        flameTongue(ctx, bx, by, len * 0.3, wid * 0.2, tilt, 'rgba(255,231,151,0.96)', 0.96);
      }
    } else {
      const count = Math.max(3, Math.round(h.h / 34));
      for (let i = 0; i < count; i += 1) {
        const f = (i + 0.5) / count;
        const by = h.y + f * h.h + Math.sin(time * 12 + i * 1.6) * 4;
        const bx = h.x + h.w * 0.44;
        const len = h.w * (1.5 + 0.4 * Math.sin(time * 18 + i * 2.3)) + 20;
        const wid = Math.max(24, (h.h / count) * (1.3 + 0.22 * Math.sin(i * 1.9)));
        const tilt = -Math.PI / 2 + Math.sin(time * 16 + i) * 0.16;
        flameTongue(ctx, bx, by, len, wid, tilt, 'rgba(92,24,9,0.98)', 1, 'rgba(30,13,7,0.6)');
        flameTongue(ctx, bx, by, len * 0.78, wid * 0.66, tilt, 'rgba(198,56,14,0.98)', 1);
        flameTongue(ctx, bx, by, len * 0.55, wid * 0.42, tilt, 'rgba(246,142,30,0.98)', 1);
        flameTongue(ctx, bx, by, len * 0.3, wid * 0.2, tilt, 'rgba(255,231,151,0.96)', 0.96);
      }
    }
    ctx.restore();
  } else if (h.phase === 'warn') {
    const p = clamp(h.power, 0, 1);
    ctx.strokeStyle = `rgba(255,176,64,${0.45 + p * 0.45})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 7]);
    ctx.lineDashOffset = -time * 40;
    rr(ctx, h.x - 5, h.y - 5, h.w + 10, h.h + 10, 9);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
    // A thin licking flame at the slot hints at what is coming.
    ctx.save();
    ctx.globalAlpha = 0.35 + p * 0.55;
    const c = h.x + h.w / 2;
    flameTongue(ctx, c, h.y + h.h * 0.4, h.h * (0.5 + p * 0.5) + 8, 18, 0, 'rgba(246,142,30,0.9)', 1);
    ctx.restore();
  }
  ctx.restore();
}

function drawHazards(ctx, state, time) {
  for (const h of state.hazards.list) {
    if (h.kind === 'pumpkin') drawPumpkinHazard(ctx, h, time);
    else if (h.kind === 'chair') drawChairHazard(ctx, h, time);
    else if (h.kind === 'pot') drawPotHazard(ctx, h, time);
    else if (h.kind === 'knife') drawKnifeHazard(ctx, h, time);
    else if (h.kind === 'fire') drawFireJet(ctx, h, time);
  }
}

/* ------------------------------------------------------------------------- characters */

/** The search cone: amber, dashed and sweeping slowly, so a searching farmer reads instantly. */
export function drawSearchCone(ctx, f, rects, time) {
  const points = visionCone(f, rects, 42);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y);
  ctx.closePath();
  const grad = ctx.createRadialGradient(f.x, f.y, 12, f.x, f.y, f.visionRange);
  grad.addColorStop(0, 'rgba(217,154,51,0.30)');
  grad.addColorStop(0.7, 'rgba(217,154,51,0.13)');
  grad.addColorStop(1, 'rgba(217,154,51,0)');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(233,185,78,0.75)';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([11, 8]);
  ctx.lineDashOffset = -time * 30;
  ctx.stroke();
  // The lantern sweep: a pale arc crawling across the cone with the slow search sweep.
  const sway = Math.sin(f.sweep * 1.8) * 0.14;
  ctx.beginPath();
  ctx.arc(f.x, f.y, f.visionRange * 0.7, f.facing - f.visionHalf * 0.8 + sway, f.facing + f.visionHalf * 0.8 + sway);
  ctx.strokeStyle = 'rgba(245,231,201,0.55)';
  ctx.lineWidth = 3;
  ctx.setLineDash([3, 11]);
  ctx.stroke();
  ctx.restore();
}

/** The trodden path back to the last-seen spot: dashed line, alternating boot prints, pulsing ring. */
export function drawSearchTrail(ctx, f, time) {
  ctx.save();
  const trail = f.searchTrail;
  if (trail && trail.length > 0) {
    ctx.strokeStyle = 'rgba(101,67,42,0.48)';
    ctx.lineWidth = 4;
    ctx.setLineDash([7, 9]);
    ctx.beginPath();
    ctx.moveTo(trail[0].x, trail[0].y);
    for (let i = 1; i < trail.length; i += 1) ctx.lineTo(trail[i].x, trail[i].y);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < trail.length; i += 1) {
      const p = trail[i];
      const q = trail[Math.min(i + 1, trail.length - 1)];
      const ang = Math.atan2(q.y - p.y, q.x - p.x);
      const side = i % 2 === 0 ? 1 : -1;
      const ox = Math.cos(ang + Math.PI / 2) * 8.5 * side;
      const oy = Math.sin(ang + Math.PI / 2) * 8.5 * side;
      ctx.save();
      ctx.translate(p.x + ox, p.y + oy);
      ctx.rotate(ang);
      ctx.globalAlpha = Math.max(0.16, 0.62 - p.age * 0.1);
      ellipse(ctx, 0, 0, 6.4, 3.4);
      ctx.fillStyle = C.brown;
      ctx.fill();
      ctx.restore();
    }
  }
  if (f.searchOrigin) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 4.4);
    ctx.globalAlpha = 0.5 + pulse * 0.4;
    ctx.strokeStyle = 'rgba(233,185,78,0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 8]);
    circle(ctx, f.searchOrigin.x, f.searchOrigin.y, 18 + pulse * 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawVision(ctx, state, time) {
  const f = state.farmer;
  if (!f) return;
  const points = visionCone(f, state.stage.occluders, 42);
  const chase = f.state === STATE.CHASE;
  const search = f.state === STATE.SEARCH;
  if (search) {
    drawSearchCone(ctx, f, state.stage.occluders, time);
    return;
  }
  const tint = chase ? '194,59,42' : search ? '217,154,51' : '233,185,78';
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y);
  ctx.closePath();
  const grad = ctx.createRadialGradient(f.x, f.y, 12, f.x, f.y, f.visionRange);
  grad.addColorStop(0, `rgba(${tint},${chase ? 0.36 : 0.3})`);
  grad.addColorStop(0.65, `rgba(${tint},${chase ? 0.18 : 0.15})`);
  grad.addColorStop(1, `rgba(${tint},0)`);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = `rgba(${tint},${chase ? 0.55 : 0.42})`;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  if (chase) {
    ctx.globalAlpha = 0.25 + 0.15 * Math.sin(time * 8);
    ctx.strokeStyle = 'rgba(194,59,42,0.8)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
}

function drawFarmerAndBubble(ctx, state, time) {
  const f = state.farmer;
  if (!f) return;
  drawFarmer(ctx, f, time);
  if (f.bubble && f.bubbleT > 0) {
    const tint = f.state === STATE.CHASE ? '#f3c4b2' : C.cream;
    drawBubble(ctx, f.x, f.y - 46, f.bubble, tint, 1);
  } else if (f.state === STATE.SEARCH) {
    // A ? stays above him for the whole search, so the state reads at a glance.
    const pulse = 1.15 + Math.sin(time * 4) * 0.12;
    drawBubble(ctx, f.x, f.y - 52, '?', C.gold, pulse);
  }
}

function drawBird(ctx, state, time) {
  const t = state.turkey;
  if (t.hidden && t.hideSpot) {
    drawTurkeyPeek(ctx, t.hideSpot, time, Math.sin(time * 3) * (t.peeking ? 3.5 : 1.5), Boolean(t.peeking));
    return;
  }
  drawTurkey(ctx, t, time);
  if (t.invuln > 0.9) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = C.cream;
    ctx.font = '900 20px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', t.x, t.y - 34);
    ctx.restore();
  }
}

/* ------------------------------------------------------------------------- furniture */

function drawHintBar(ctx, state) {
  const t = state.turkey;
  let text = '';
  if (state.banner) return;
  if (t.hidden) {
    text = 'HIDDEN  ·  E COME OUT  ·  KEEP STILL TO BREATHE';
  } else if (state.nearHide) {
    const label = state.nearHide.kind.toUpperCase();
    text = `E  HIDE BEHIND THE ${label}`;
  } else if (state.farmer && state.farmer.state === STATE.CHASE) {
    text = 'RUN!  SHIFT SPRINTS  ·  SPACE HOPS  ·  CLICK GOBBLES';
  }
  if (!text) return;
  ctx.font = '800 15px Verdana, sans-serif';
  const width = ctx.measureText(text).width + 44;
  const x = 640 - width / 2;
  fillRR(ctx, x, 687, width, 28, 14, 'rgba(27,17,11,0.78)');
  ctx.strokeStyle = 'rgba(233,185,78,0.5)';
  ctx.lineWidth = 1.5;
  rr(ctx, x, 687, width, 28, 14);
  ctx.stroke();
  ctx.fillStyle = t.hidden ? C.gold : C.cream;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 640, 702);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawBanner(ctx, state) {
  const b = state.banner;
  if (!b) return;
  const alpha = clamp(Math.min(b.t / 0.45, (b.max - b.t) / 0.2, 1), 0, 1);
  ctx.save();
  ctx.globalAlpha = alpha;
  fillRR(ctx, 360, 360, 560, 112, 18, 'rgba(43,26,18,0.84)');
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 3;
  rr(ctx, 360, 360, 560, 112, 18);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = C.cream;
  ctx.font = '900 34px Georgia, serif';
  ctx.fillText(b.title, 640, 408);
  ctx.fillStyle = C.creamDark;
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText(b.sub, 640, 440);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawMood(ctx, state, time) {
  const f = state.farmer;
  if (f && f.state === STATE.CHASE) {
    const pulse = 0.7 + 0.3 * Math.sin(time * 7);
    const vig = ctx.createRadialGradient(640, 380, 280, 640, 380, 760);
    vig.addColorStop(0, 'rgba(194,59,42,0)');
    vig.addColorStop(1, `rgba(194,59,42,${0.26 * pulse})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, 1280, 720);
  }
}

/* ------------------------------------------------------------------------- frame */

export function drawWorld(ctx, state, time) {
  const stage = state.stage;
  if (!stage) return;
  drawOutside(ctx);
  drawFloor(ctx, stage, time);
  drawDoor(ctx, stage.exit, time);
  if (state.farmer) drawSearchTrail(ctx, state.farmer, time);
  for (const cob of state.cornField) {
    if (!cob.taken) drawCorn(ctx, cob, time);
  }
  drawProps(ctx, state, time);
  drawHazards(ctx, state, time);
  drawVision(ctx, state, time);
  drawFarmerAndBubble(ctx, state, time);
  drawBird(ctx, state, time);
  drawParticles(ctx, state.particles);
  drawHintBar(ctx, state);
  drawBanner(ctx, state);
  drawMood(ctx, state, time);
}

export function drawGame(ctx, state, time) {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate(Math.sin(time * 80) * 6 * state.shake, Math.cos(time * 67) * 4 * state.shake);
  }
  drawWorld(ctx, state, time);
  ctx.restore();
  // Flash stays screen-aligned so a shaking camera never leaves a seam.
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(194,59,42,${clamp(state.flash * 0.5, 0, 0.3)})`;
    ctx.fillRect(0, 0, 1280, 720);
  }
}
