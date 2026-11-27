// Paints a frame of the world: the three floors, every prop, the hazards and their telegraphs, the
// lantern cone, the two characters, particles, the hint bar and the stage banner. No rules live here.
import {
  C, clamp, drawCorn, drawPumpkin, drawHayBale, drawBush, drawTable, drawCounter, drawCrate,
  drawStove, drawChair, drawPot, drawKnife, drawDoor, drawTurkey, drawTurkeyPeek, drawFarmer,
  drawBubble, drawTrough, drawWallPartition, drawFireplace, drawSofa, drawFridge, fillRR, rr,
  fillCircle, ellipse,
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

function fireForStove(state, jet) {
  const fires = state.hazards.list.filter((h) => h.kind === 'fire');
  const index = jet === 'b' ? 1 : 0;
  return fires[index] ?? null;
}

function stoveGlow(fire) {
  if (!fire) return 0.1;
  if (fire.phase === 'on') return 1;
  if (fire.phase === 'warn') return 0.25 + fire.power * 0.6;
  return 0.08;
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
        drawStove(ctx, prop.x, prop.y, prop.w, prop.h, stoveGlow(fireForStove(state, prop.jet)));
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
    drawKnife(ctx, h.x, h.y, h.angle, 1.15);
    ctx.restore();
    warnBadge(ctx, h.x + Math.cos(h.angle) * 34, h.y + Math.sin(h.angle) * 34 - 30, time, 0.8);
    return;
  }
  const dir = Math.atan2(h.vy, h.vx);
  const across = dir + Math.PI / 2;
  ctx.save();
  ctx.strokeStyle = 'rgba(245,231,201,0.34)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i += 1) {
    const back = 22 + i * 14;
    const bx = h.x - Math.cos(dir) * back;
    const by = h.y - Math.sin(dir) * back;
    const spread = 4 + i * 2;
    ctx.beginPath();
    ctx.moveTo(bx + Math.cos(across) * spread, by + Math.sin(across) * spread);
    ctx.lineTo(bx - Math.cos(dir) * 10 + Math.cos(across) * spread * 0.4, by - Math.sin(dir) * 10 + Math.sin(across) * spread * 0.4);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.22;
  drawKnife(ctx, h.x - h.vx * 0.04, h.y - h.vy * 0.04, h.spin - 0.6, 1.1);
  ctx.globalAlpha = 0.12;
  drawKnife(ctx, h.x - h.vx * 0.08, h.y - h.vy * 0.08, h.spin - 1.2, 1.1);
  ctx.restore();
  drawKnife(ctx, h.x, h.y, h.spin, 1.18);
}

function flameTongue(ctx, x, y, len, wid, angle, color, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(-wid / 2, 0);
  ctx.bezierCurveTo(-wid * 0.55, -len * 0.3, -wid * 0.3, -len * 0.74, 0, -len);
  ctx.bezierCurveTo(wid * 0.3, -len * 0.74, wid * 0.55, -len * 0.3, wid / 2, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawFireJet(ctx, h, time) {
  const horizontal = h.w >= h.h;
  ctx.save();
  const base = horizontal
    ? ctx.createLinearGradient(0, h.y, 0, h.y + h.h)
    : ctx.createLinearGradient(h.x, 0, h.x + h.w, 0);
  base.addColorStop(0, '#665b4e');
  base.addColorStop(0.45, '#40362d');
  base.addColorStop(1, '#241c16');
  fillRR(ctx, h.x, h.y, h.w, h.h, 6, base);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  rr(ctx, h.x, h.y, h.w, h.h, 6);
  ctx.stroke();

  // A metal floor drain: bright long rims, three dark grooves and bolted end caps.
  ctx.strokeStyle = 'rgba(223,228,232,0.42)';
  ctx.lineWidth = 1.8;
  for (const f of [0.12, 0.88]) {
    ctx.beginPath();
    if (horizontal) {
      ctx.moveTo(h.x + 10, h.y + h.h * f);
      ctx.lineTo(h.x + h.w - 10, h.y + h.h * f);
    } else {
      ctx.moveTo(h.x + h.w * f, h.y + 10);
      ctx.lineTo(h.x + h.w * f, h.y + h.h - 10);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(14,9,6,0.62)';
  ctx.lineWidth = 2.2;
  for (const f of [0.3, 0.5, 0.7]) {
    ctx.beginPath();
    if (horizontal) {
      ctx.moveTo(h.x + 12, h.y + h.h * f);
      ctx.lineTo(h.x + h.w - 12, h.y + h.h * f);
    } else {
      ctx.moveTo(h.x + h.w * f, h.y + 12);
      ctx.lineTo(h.x + h.w * f, h.y + h.h - 12);
    }
    ctx.stroke();
  }
  const rivets = 4;
  for (let i = 0; i < rivets; i += 1) {
    const f = i < 2 ? 0.035 + i * 0.035 : 0.895 + (i - 2) * 0.035;
    const rx = horizontal ? h.x + h.w * f : h.x + h.w / 2;
    const ry = horizontal ? h.y + h.h / 2 : h.y + h.h * f;
    fillCircle(ctx, rx, ry, 2.1, 'rgba(223,228,232,0.55)');
  }

  if (h.phase === 'on') {
    ctx.save();
    // Flames leap out of the grate; only their bases stay inside it.
    ctx.beginPath();
    if (horizontal) ctx.rect(h.x - 10, h.y - 80, h.w + 20, h.h + 80);
    else ctx.rect(h.x - 80, h.y - 10, h.w + 160, h.h + 20);
    ctx.clip();
    if (horizontal) {
      const count = Math.max(8, Math.round(h.w / 32));
      for (let i = 0; i < count; i += 1) {
        const f = (i + 0.5) / count;
        const bx = h.x + f * h.w + Math.sin(time * 13 + i * 1.7) * 3;
        const by = h.y + 4;
        const len = h.h * (0.72 + 0.42 * Math.sin(time * 21 + i * 2.7)) + 8;
        const wid = Math.max(14, (h.w / count) * (1.25 + 0.25 * Math.sin(i * 1.7)));
        const tilt = Math.sin(time * 15 + i * 1.9) * 0.18;
        flameTongue(ctx, bx, by, len, wid, tilt, 'rgba(194,80,30,0.95)', 0.95);
        flameTongue(ctx, bx, by, len * 0.68, wid * 0.58, tilt, 'rgba(249,190,70,0.95)', 0.95);
        flameTongue(ctx, bx, by, len * 0.36, wid * 0.28, tilt, 'rgba(255,247,214,0.95)', 0.9);
      }
    } else {
      const count = Math.max(10, Math.round(h.h / 28));
      for (let i = 0; i < count; i += 1) {
        const f = (i + 0.5) / count;
        const by = h.y + f * h.h + Math.sin(time * 12 + i * 1.6) * 3;
        const bx = h.x + h.w / 2;
        const len = h.w * (0.7 + 0.4 * Math.sin(time * 19 + i * 2.3)) + 7;
        const wid = Math.max(14, (h.h / count) * (1.25 + 0.25 * Math.sin(i * 1.9)));
        const side = i % 2 === 0 ? -1 : 1;
        const tilt = side * (Math.PI / 2) + Math.sin(time * 16 + i) * 0.18;
        flameTongue(ctx, bx, by, len, wid, tilt, 'rgba(194,80,30,0.95)', 0.95);
        flameTongue(ctx, bx, by, len * 0.68, wid * 0.58, tilt, 'rgba(249,190,70,0.95)', 0.95);
        flameTongue(ctx, bx, by, len * 0.36, wid * 0.28, tilt, 'rgba(255,247,214,0.95)', 0.9);
      }
    }
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(
      h.x + h.w / 2, h.y + h.h / 2, 4,
      h.x + h.w / 2, h.y + h.h / 2, Math.max(h.w, h.h) * 0.55,
    );
    halo.addColorStop(0, 'rgba(249,190,70,0.5)');
    halo.addColorStop(1, 'rgba(249,190,70,0)');
    fillCircle(ctx, h.x + h.w / 2, h.y + h.h / 2, Math.max(h.w, h.h) * 0.55, halo);
    ctx.restore();
  } else if (h.phase === 'warn') {
    const p = clamp(h.power, 0, 1);
    ctx.save();
    ctx.beginPath();
    rr(ctx, h.x, h.y, h.w, h.h, 6);
    ctx.clip();
    const glow = ctx.createRadialGradient(
      h.x + h.w / 2, h.y + h.h / 2, 2,
      h.x + h.w / 2, h.y + h.h / 2, Math.max(h.w, h.h) * 0.45,
    );
    glow.addColorStop(0, `rgba(249,190,70,${0.15 + p * 0.65})`);
    glow.addColorStop(0.6, `rgba(194,80,30,${0.1 + p * 0.35})`);
    glow.addColorStop(1, 'rgba(194,80,30,0)');
    fillCircle(ctx, h.x + h.w / 2, h.y + h.h / 2, Math.max(h.w, h.h) * 0.45, glow);
    ctx.restore();
    ctx.strokeStyle = `rgba(249,190,70,${0.35 + p * 0.5})`;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([9, 7]);
    ctx.lineDashOffset = -time * 40;
    rr(ctx, h.x - 3, h.y - 3, h.w + 6, h.h + 6, 7);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
  } else {
    ctx.save();
    ctx.globalAlpha = 0.5;
    fillRR(ctx, h.x + 4, h.y + 4, h.w - 8, h.h - 8, 4, 'rgba(194,80,30,0.35)');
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

function drawVision(ctx, state, time) {
  const f = state.farmer;
  if (!f) return;
  const points = visionCone(f, state.stage.occluders, 42);
  const chase = f.state === STATE.CHASE;
  const search = f.state === STATE.SEARCH;
  const tint = chase ? '194,59,42' : search ? '217,154,51' : '233,185,78';
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y);
  ctx.closePath();
  const grad = ctx.createRadialGradient(f.x, f.y, 12, f.x, f.y, f.visionRange);
  grad.addColorStop(0, `rgba(${tint},${chase ? 0.36 : 0.24})`);
  grad.addColorStop(0.65, `rgba(${tint},${chase ? 0.18 : 0.1})`);
  grad.addColorStop(1, `rgba(${tint},0)`);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = `rgba(${tint},${chase ? 0.55 : 0.3})`;
  ctx.lineWidth = 2;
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
  }
}

function drawBird(ctx, state, time) {
  const t = state.turkey;
  if (t.hidden && t.hideSpot) {
    drawTurkeyPeek(ctx, t.hideSpot, time, Math.sin(time * 3) * 1.5);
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
