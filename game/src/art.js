// The look of The Unstuffed: one autumn palette and the drawing primitives every prop, character
// and screen is painted from. Nothing here knows the rules; it only knows shapes and colours.
export const C = {
  ink: '#2b1a12',
  deep: '#3a2417',
  brown: '#65432a',
  brownLight: '#7d5636',
  wood: '#8a5a32',
  woodDark: '#5d3a22',
  rust: '#b04a22',
  rustDark: '#87351a',
  ochre: '#d99a33',
  gold: '#e9b94e',
  cream: '#f5e7c9',
  creamDark: '#e3cfa6',
  olive: '#7d833f',
  oliveDark: '#555e2b',
  grass: '#93954c',
  grassDark: '#757a3a',
  red: '#c23b2a',
  pink: '#de7b63',
  steel: '#c9ced2',
  steelDark: '#8b949c',
  shadow: 'rgba(43, 26, 18, 0.24)',
};

export const TAU = Math.PI * 2;

export function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/** Shortest signed angle from a to b, in (-PI, PI]. */
export function angleDelta(a, b) {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

export function approachAngle(from, to, step) {
  const d = angleDelta(from, to);
  return from + clamp(d, -step, step);
}

/** Rounded rectangle as a path (no fill or stroke). */
export function rr(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, color) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

export function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
}

export function fillCircle(ctx, x, y, r, color) {
  circle(ctx, x, y, r);
  ctx.fillStyle = color;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, TAU);
}

export function shadow(ctx, x, y, rx, ry, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = 0.26 * alpha;
  ellipse(ctx, x, y, rx, ry);
  ctx.fillStyle = C.ink;
  ctx.fill();
  ctx.restore();
}

export function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-9, -2, -7, -10, -1, -8);
  ctx.bezierCurveTo(1, -7.5, 0, -6, 0, -6);
  ctx.bezierCurveTo(0, -6, -1, -7.5, 1, -8);
  ctx.bezierCurveTo(7, -10, 9, -2, 0, 5);
  ctx.closePath();
  ctx.fillStyle = filled ? C.red : 'rgba(43,26,18,0.28)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = C.ink;
  ctx.stroke();
  if (filled) {
    ctx.beginPath();
    ctx.ellipse(-4.5, -4, 2.4, 1.5, -0.6, 0, TAU);
    ctx.fillStyle = 'rgba(255,240,214,0.55)';
    ctx.fill();
  }
  ctx.restore();
}

export function drawCornIcon(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35);
  const s = size / 18;
  ctx.scale(s, s);
  // husk leaves
  ctx.fillStyle = C.olive;
  ellipse(ctx, -7, 3, 5, 11, 0.5);
  ctx.fill();
  ellipse(ctx, 7, 3, 5, 11, -0.5);
  ctx.fill();
  // cob
  ellipse(ctx, 0, 0, 6.5, 11);
  ctx.fillStyle = C.gold;
  ctx.fill();
  ctx.strokeStyle = C.ochre;
  ctx.lineWidth = 1.5;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-1.5, i * 4);
    ctx.lineTo(1.5, i * 4);
    ctx.stroke();
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ellipse(ctx, 0, 0, 6.5, 11);
  ctx.stroke();
  ctx.restore();
}

export function drawCorn(ctx, corn, time) {
  const bob = Math.sin(time * 3 + corn.phase) * 2.5;
  shadow(ctx, corn.x, corn.y + 9, 9, 4, 0.8);
  ctx.save();
  ctx.translate(corn.x, corn.y + bob);
  ctx.rotate(corn.spin);
  const s = corn.golden ? 1.25 : 1;
  ctx.scale(s, s);
  ctx.fillStyle = C.olive;
  ellipse(ctx, -7, 3, 5, 11, 0.5);
  ctx.fill();
  ellipse(ctx, 7, 3, 5, 11, -0.5);
  ctx.fill();
  ellipse(ctx, 0, 0, 6.5, 11);
  ctx.fillStyle = corn.golden ? C.cream : C.gold;
  ctx.fill();
  ctx.strokeStyle = corn.golden ? C.ochre : C.ochre;
  ctx.lineWidth = 1.5;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-2, i * 4);
    ctx.lineTo(2, i * 4);
    ctx.stroke();
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.6;
  ellipse(ctx, 0, 0, 6.5, 11);
  ctx.stroke();
  ctx.restore();
  if (corn.golden) {
    ctx.save();
    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(time * 6);
    circle(ctx, corn.x, corn.y + bob, 16);
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
}

export function drawPumpkin(ctx, x, y, r, spin) {
  shadow(ctx, x, y + r * 0.7, r * 0.95, r * 0.4);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin % TAU);
  for (let i = -1; i <= 1; i += 1) {
    ellipse(ctx, i * r * 0.34, 0, r * 0.55, r * 0.82);
    ctx.fillStyle = i === 0 ? '#c8641f' : '#b4551a';
    ctx.fill();
  }
  ellipse(ctx, 0, 0, r * 0.9, r * 0.78);
  ctx.strokeStyle = C.rustDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = C.oliveDark;
  ctx.fillRect(-2, -r * 0.95, 4, 8);
  ctx.restore();
}

export function drawHayBale(ctx, x, y, w, h) {
  shadow(ctx, x + w / 2, y + h + 3, w * 0.52, 7);
  fillRR(ctx, x, y, w, h, 12, C.ochre);
  ctx.save();
  ctx.beginPath();
  rr(ctx, x, y, w, h, 12);
  ctx.clip();
  ctx.strokeStyle = 'rgba(122,79,26,0.55)';
  ctx.lineWidth = 1.4;
  for (let i = 1; i < 7; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 4, y + (h * i) / 7);
    ctx.lineTo(x + w - 4, y + (h * i) / 7 + 2);
    ctx.stroke();
  }
  for (let i = 0; i < 9; i += 1) {
    const sx = x + ((i * 37) % Math.max(1, w - 8)) + 4;
    const sy = y + ((i * 23) % Math.max(1, h - 8)) + 4;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 6, sy - 3);
    ctx.strokeStyle = 'rgba(245,231,201,0.5)';
    ctx.stroke();
  }
  ctx.restore();
  rr(ctx, x, y, w, h, 12);
  ctx.strokeStyle = C.woodDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  fillRR(ctx, x + 8, y + 10, 6, h - 20, 3, C.rustDark);
  fillRR(ctx, x + w - 14, y + 10, 6, h - 20, 3, C.rustDark);
}

export function drawBush(ctx, x, y, w, h, time) {
  shadow(ctx, x + w / 2, y + h + 2, w * 0.5, 6);
  const blobs = [
    [0.24, 0.52, 0.34],
    [0.5, 0.44, 0.42],
    [0.76, 0.56, 0.33],
    [0.4, 0.68, 0.3],
    [0.64, 0.7, 0.29],
  ];
  for (let i = 0; i < blobs.length; i += 1) {
    const [bx, by, br] = blobs[i];
    fillCircle(ctx, x + w * bx, y + h * by, Math.min(w, h) * br, i % 2 ? C.olive : C.oliveDark);
  }
  ctx.save();
  ctx.globalAlpha = 0.5 + Math.sin(time * 1.4) * 0.08;
  fillCircle(ctx, x + w * 0.4, y + h * 0.32, Math.min(w, h) * 0.16, C.gold);
  ctx.restore();
}

export function drawTable(ctx, x, y, w, h) {
  shadow(ctx, x + w / 2, y + h + 4, w * 0.52, 8);
  fillRR(ctx, x + 6, y + h - 14, 10, 18, 3, C.woodDark);
  fillRR(ctx, x + w - 16, y + h - 14, 10, 18, 3, C.woodDark);
  fillRR(ctx, x, y, w, h, 8, C.wood);
  fillRR(ctx, x + 6, y + 5, w - 12, h - 16, 6, C.brownLight);
  ctx.strokeStyle = 'rgba(43,26,18,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 16, y + h * 0.4);
  ctx.lineTo(x + w - 16, y + h * 0.4);
  ctx.moveTo(x + 16, y + h * 0.65);
  ctx.lineTo(x + w - 16, y + h * 0.65);
  ctx.stroke();
  // a pie, because it is Thanksgiving
  fillCircle(ctx, x + w * 0.72, y + h * 0.42, 12, C.ochre);
  ctx.strokeStyle = C.rustDark;
  ctx.lineWidth = 2;
  circle(ctx, x + w * 0.72, y + h * 0.42, 12);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w * 0.72 - 5, y + h * 0.42);
  ctx.lineTo(x + w * 0.72 + 5, y + h * 0.42);
  ctx.stroke();
  fillRR(ctx, x + w * 0.22, y + h * 0.35, 22, 16, 4, C.cream);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  rr(ctx, x + w * 0.22, y + h * 0.35, 22, 16, 4);
  ctx.stroke();
}

export function drawCounter(ctx, x, y, w, h) {
  shadow(ctx, x + w / 2, y + h + 3, w * 0.52, 7);
  fillRR(ctx, x, y + 8, w, h - 8, 6, C.oliveDark);
  fillRR(ctx, x + 4, y, w - 8, h * 0.55, 6, C.cream);
  ctx.strokeStyle = C.creamDark;
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + (w * i) / 4, y + 6);
    ctx.lineTo(x + (w * i) / 4, y + h * 0.48);
    ctx.stroke();
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 6);
  ctx.stroke();
  fillRR(ctx, x + 10, y + h * 0.62, 12, 5, 2, C.gold);
  fillRR(ctx, x + 30, y + h * 0.62, 12, 5, 2, C.gold);
}

export function drawCrate(ctx, x, y, w, h) {
  shadow(ctx, x + w / 2, y + h + 3, w * 0.52, 6);
  fillRR(ctx, x, y, w, h, 5, C.wood);
  ctx.strokeStyle = C.woodDark;
  ctx.lineWidth = 3;
  rr(ctx, x + 2, y + 2, w - 4, h - 4, 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 5, y + 5);
  ctx.lineTo(x + w - 5, y + h - 5);
  ctx.moveTo(x + w - 5, y + 5);
  ctx.lineTo(x + 5, y + h - 5);
  ctx.stroke();
}

export function drawStove(ctx, x, y, w, h, glow) {
  shadow(ctx, x + w / 2, y + h + 4, w * 0.57, 8);

  // Warm halo from the open oven door, strongest while the jets are firing.
  const mouthW = w * 0.68;
  const mouthH = h * 0.42;
  const mx = x + (w - mouthW) / 2;
  const my = y + h * 0.32;
  if (glow > 0.15) {
    const halo = ctx.createRadialGradient(
      mx + mouthW / 2, my + mouthH * 0.6, 6,
      mx + mouthW / 2, my + mouthH * 0.6, w * 1.15,
    );
    halo.addColorStop(0, `rgba(255, 176, 70, ${0.36 * glow})`);
    halo.addColorStop(0.55, `rgba(224, 96, 24, ${0.18 * glow})`);
    halo.addColorStop(1, 'rgba(224, 96, 24, 0)');
    fillCircle(ctx, mx + mouthW / 2, my + mouthH * 0.6, w * 1.15, halo);
  }

  // Cast-iron body.
  fillRR(ctx, x, y, w, h, 8, '#4a3a34');
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 8);
  ctx.stroke();
  fillRR(ctx, x + 8, y + 8, w - 16, h - 16, 5, '#332620');

  // The open mouth: a black throat with coals and a hot gradient.
  fillRR(ctx, mx - 4, my - 4, mouthW + 8, mouthH + 8, 5, '#15100d');
  const fire = ctx.createLinearGradient(0, my, 0, my + mouthH);
  fire.addColorStop(0, glow > 0.4 ? 'rgba(255, 224, 150, 0.95)' : 'rgba(120, 54, 20, 0.7)');
  fire.addColorStop(0.45, `rgba(240, 126, 34, ${0.55 + glow * 0.4})`);
  fire.addColorStop(1, 'rgba(96, 26, 8, 0.95)');
  fillRR(ctx, mx, my, mouthW, mouthH, 4, fire);
  fillCircle(ctx, mx + mouthW * 0.3, my + mouthH * 0.66, 3.4, `rgba(255, 236, 170, ${0.5 + glow * 0.5})`);
  fillCircle(ctx, mx + mouthW * 0.64, my + mouthH * 0.55, 2.6, `rgba(255, 206, 112, ${0.5 + glow * 0.5})`);
  ctx.strokeStyle = `rgba(255, 190, 96, ${0.35 + glow * 0.6})`;
  ctx.lineWidth = 2;
  rr(ctx, mx - 1, my - 1, mouthW + 2, mouthH + 2, 4);
  ctx.stroke();

  // The door itself, hinged at the mouth and swung down toward the viewer.
  ctx.save();
  ctx.translate(x + w / 2, my + mouthH - 1);
  ctx.beginPath();
  ctx.moveTo(-mouthW / 2 - 5, 0);
  ctx.lineTo(mouthW / 2 + 5, 0);
  ctx.lineTo(mouthW / 2 - 3, 21);
  ctx.lineTo(-mouthW / 2 + 3, 21);
  ctx.closePath();
  ctx.fillStyle = '#5a463a';
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  fillRR(ctx, -mouthW / 2 + 10, 5, mouthW - 20, 9, 3, '#3b2c25');
  fillCircle(ctx, 0, 13, 2.6, glow > 0.4 ? C.gold : C.steelDark);
  ctx.restore();

  fillCircle(ctx, x + 12, y + 12, 3, C.steelDark);
  fillCircle(ctx, x + w - 12, y + 12, 3, C.steelDark);
}

export function drawChair(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  shadow(ctx, 2, 8, 16, 6);
  ctx.strokeStyle = C.woodDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-11, 8);
  ctx.lineTo(-13, 16);
  ctx.moveTo(11, 8);
  ctx.lineTo(13, 16);
  ctx.stroke();
  fillRR(ctx, -15, -4, 30, 14, 3, C.wood);
  fillRR(ctx, -15, -14, 30, 8, 3, C.rustDark);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  rr(ctx, -15, -14, 30, 24, 4);
  ctx.stroke();
  ctx.restore();
}

export function drawPot(ctx, x, y, r, fallScale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(fallScale, fallScale);
  ctx.fillStyle = '#4a4a48';
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.82, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  fillRR(ctx, -r - 5, -6, 8, 13, 3, '#34342f');
  fillRR(ctx, r - 3, -6, 8, 13, 3, '#34342f');
  ctx.strokeStyle = 'rgba(245,231,201,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -2, r * 0.55, 3.5, 5.1);
  ctx.stroke();
  ctx.restore();
}

export function drawKnife(ctx, x, y, angle, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  // Keep any alpha the caller set (the motion ghosts in the hazard layer rely on it).
  const alpha = ctx.globalAlpha;
  ctx.globalAlpha = alpha * 0.26;
  ctx.fillStyle = C.ink;
  rr(ctx, -56, 6, 88, 7, 3.5);
  ctx.fill();
  ctx.globalAlpha = alpha;

  // A classic carving knife: a long, slender blade with a straight spine, a bellying edge and a
  // sharp point at -64, then a bolster and a dark riveted handle behind it.
  const steel = ctx.createLinearGradient(0, -7, 0, 6);
  steel.addColorStop(0, '#f4f6f6');
  steel.addColorStop(0.42, '#c2cacd');
  steel.addColorStop(1, '#7e888f');
  ctx.beginPath();
  ctx.moveTo(-64, 0);
  ctx.bezierCurveTo(-52, -4.4, -26, -5.6, -2, -5.6);
  ctx.lineTo(-2, 3.2);
  ctx.bezierCurveTo(-26, 6.4, -50, 4.6, -64, 0);
  ctx.closePath();
  ctx.fillStyle = steel;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Spine highlight and a brighter bevel just above the edge.
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-56, -1.8);
  ctx.bezierCurveTo(-42, -4.4, -22, -5.2, -5, -5);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-54, 2.6);
  ctx.bezierCurveTo(-40, 4.2, -22, 4.4, -6, 2.6);
  ctx.stroke();

  // Bolster, then a dark riveted handle with a rounded pommel.
  fillRR(ctx, -3.5, -6.4, 8, 12.8, 2.5, C.steelDark);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  rr(ctx, -3.5, -6.4, 8, 12.8, 2.5);
  ctx.stroke();
  fillRR(ctx, 3.5, -5.4, 28, 10.8, 4.5, '#4a2f1e');
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  rr(ctx, 3.5, -5.4, 28, 10.8, 4.5);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(20,10,5,0.35)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(8, -2.6);
  ctx.lineTo(28, -3.4);
  ctx.moveTo(8, 1.4);
  ctx.lineTo(28, 0.8);
  ctx.stroke();
  fillCircle(ctx, 10.5, 0, 1.9, C.steel);
  fillCircle(ctx, 18.5, 0, 1.9, C.steel);
  fillCircle(ctx, 26.5, 0, 1.9, C.steel);
  ctx.restore();
}

/** A bright plaque with a gold arrow, for exits that must read at thumbnail size. */
function drawExitSign(ctx, cx, cy) {
  ctx.save();
  // Dark plaque, gold border, cream lettering: legible over grass, crates and bales.
  fillRR(ctx, cx - 42, cy - 36, 84, 28, 7, 'rgba(43,26,18,0.94)');
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 2.5;
  rr(ctx, cx - 42, cy - 36, 84, 28, 7);
  ctx.stroke();
  ctx.fillStyle = C.cream;
  ctx.font = '800 17px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EXIT', cx, cy - 15);
  // A gold arrow pointing down at the door.
  ctx.beginPath();
  ctx.moveTo(cx - 9, cy - 6);
  ctx.lineTo(cx + 9, cy - 6);
  ctx.lineTo(cx, cy + 4);
  ctx.closePath();
  ctx.fillStyle = C.gold;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export function drawDoor(ctx, door, time) {
  const { x, y, w, h } = door;
  ctx.save();
  const pulse = 0.55 + 0.25 * Math.sin(time * 2.4);
  // Flagged exits get a stronger halo and a proper sign so they read at thumbnail size.
  ctx.globalAlpha = (door.sign ? 0.4 : 0.22) * pulse;
  fillRR(ctx, x - 22, y - 14, w + 44, h + 24, 20, C.gold);
  ctx.globalAlpha = 1;
  fillRR(ctx, x - 6, y - 6, w + 12, h + 12, 8, C.woodDark);
  fillRR(ctx, x, y, w, h, 5, C.wood);
  ctx.strokeStyle = 'rgba(43,26,18,0.45)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 5, y + (h * i) / 3);
    ctx.lineTo(x + w - 5, y + (h * i) / 3);
    ctx.stroke();
  }
  fillCircle(ctx, x + w - 12, y + h / 2, 4, C.gold);
  if (door.sign) {
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 2.5;
    rr(ctx, x - 2, y - 2, w + 4, h + 4, 6);
    ctx.stroke();
    drawExitSign(ctx, x + w / 2, y - 12);
  } else {
    ctx.fillStyle = C.ink;
    ctx.font = '700 13px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT', x + w / 2, y - 12);
  }
  ctx.restore();
}

export function drawTrough(ctx, x, y, w, h) {
  shadow(ctx, x + w / 2, y + h + 3, w * 0.5, 6);
  fillRR(ctx, x, y, w, h, 10, C.woodDark);
  fillRR(ctx, x + 6, y + 5, w - 12, h - 16, 7, C.wood);
  ctx.save();
  ellipse(ctx, x + w / 2, y + h * 0.42, w * 0.36, h * 0.22);
  ctx.fillStyle = '#5c7f86';
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.arc(x + w * 0.4, y + h * 0.38, w * 0.16, 3.4, 4.6);
  ctx.strokeStyle = C.cream;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  rr(ctx, x, y, w, h, 10);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

export function drawWallPartition(ctx, x, y, w, h) {
  ctx.save();
  ctx.globalAlpha = 0.35;
  fillRR(ctx, x + 6, y + 6, w, h, 4, C.ink);
  ctx.restore();
  fillRR(ctx, x, y, w, h, 4, C.creamDark);
  ctx.strokeStyle = 'rgba(122,88,52,0.4)';
  ctx.lineWidth = 1.5;
  if (w > h) {
    for (let i = 1; i < 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + (w * i) / 6, y + 4);
      ctx.lineTo(x + (w * i) / 6, y + h - 4);
      ctx.stroke();
    }
  } else {
    for (let i = 1; i < 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 4, y + (h * i) / 6);
      ctx.lineTo(x + w - 4, y + (h * i) / 6);
      ctx.stroke();
    }
  }
  fillRR(ctx, x - 2, y - 4, w + 4, 7, 3, C.wood);
  fillRR(ctx, x - 2, y + h - 3, w + 4, 7, 3, C.woodDark);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.5;
  rr(ctx, x, y, w, h, 4);
  ctx.stroke();
  // a little framed landscape, because every farmhouse wall has one
  const fw = Math.min(w - 16, 22);
  const fh = Math.min(h - 16, 26);
  fillRR(ctx, x + w / 2 - fw / 2, y + 20, fw, fh, 3, C.ochre);
  ctx.strokeStyle = C.woodDark;
  ctx.lineWidth = 2;
  rr(ctx, x + w / 2 - fw / 2, y + 20, fw, fh, 3);
  ctx.stroke();
}

export function drawFireplace(ctx, x, y, w, h, time) {
  shadow(ctx, x + w / 2, y + h + 4, w * 0.52, 8);
  fillRR(ctx, x, y, w, h, 6, C.steelDark);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.5;
  rr(ctx, x, y, w, h, 6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(43,26,18,0.4)';
  ctx.lineWidth = 1.4;
  for (let row = 1; row < 4; row += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 4, y + (h * row) / 4);
    ctx.lineTo(x + w - 4, y + (h * row) / 4);
    ctx.stroke();
  }
  const mouthW = w * 0.46;
  const mouthH = h * 0.46;
  fillRR(ctx, x + (w - mouthW) / 2, y + h - mouthH - 4, mouthW, mouthH, 5, '#241612');
  const flicker = 0.7 + Math.sin(time * 9) * 0.15;
  ellipse(ctx, x + w / 2, y + h - 12, mouthW * 0.3, mouthH * 0.4);
  ctx.fillStyle = 'rgba(194,59,42,0.75)';
  ctx.fill();
  ctx.save();
  ctx.globalAlpha = flicker;
  ellipse(ctx, x + w / 2, y + h - 15, mouthW * 0.16, mouthH * 0.24);
  ctx.fillStyle = C.gold;
  ctx.fill();
  ctx.restore();
  fillRR(ctx, x - 8, y - 6, w + 16, 12, 5, C.wood);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  rr(ctx, x - 8, y - 6, w + 16, 12, 5);
  ctx.stroke();
  // stockings, hung with care
  fillRR(ctx, x + w * 0.3, y + 12, 12, 16, 4, C.cream);
  fillRR(ctx, x + w * 0.62, y + 12, 12, 16, 4, C.rust);
}

export function drawSofa(ctx, x, y, w, h) {
  shadow(ctx, x + w / 2, y + h + 4, w * 0.52, 8);
  fillRR(ctx, x, y, w, h, 12, C.oliveDark);
  if (h >= w) {
    fillRR(ctx, x + 8, y + 10, w - 16, h - 30, 9, C.olive);
    fillRR(ctx, x + 14, y + 24, w - 28, h * 0.32, 7, C.ochre);
    fillRR(ctx, x + 14, y + h * 0.56, w - 28, h * 0.24, 7, C.creamDark);
  } else {
    fillRR(ctx, x + 10, y + 8, w - 20, h - 30, 9, C.olive);
    fillRR(ctx, x + 20, y + 14, w * 0.3, h - 40, 7, C.ochre);
    fillRR(ctx, x + w * 0.55, y + 14, w * 0.3, h - 40, 7, C.creamDark);
  }
  fillRR(ctx, x - 4, y + 4, 10, h - 8, 5, C.oliveDark);
  fillRR(ctx, x + w - 6, y + 4, 10, h - 8, 5, C.oliveDark);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.5;
  rr(ctx, x, y, w, h, 12);
  ctx.stroke();
  fillRR(ctx, x + 8, y + h - 12, 10, 8, 3, C.woodDark);
  fillRR(ctx, x + w - 18, y + h - 12, 10, 8, 3, C.woodDark);
}

export function drawFridge(ctx, x, y, w, h) {
  shadow(ctx, x + w / 2, y + h + 4, w * 0.52, 7);
  fillRR(ctx, x, y, w, h, 9, C.cream);
  ctx.strokeStyle = C.creamDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 4, y + h * 0.36);
  ctx.lineTo(x + w - 4, y + h * 0.36);
  ctx.stroke();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.5;
  rr(ctx, x, y, w, h, 9);
  ctx.stroke();
  fillRR(ctx, x + w - 16, y + 14, 6, h * 0.16, 3, C.steelDark);
  fillRR(ctx, x + w - 16, y + h * 0.42, 6, h * 0.2, 3, C.steelDark);
  fillCircle(ctx, x + 14, y + 16, 4, C.rust);
  fillCircle(ctx, x + 24, y + 20, 3, C.olive);
  fillRR(ctx, x + 10, y + h * 0.52, 14, 10, 2, C.gold);
  fillRR(ctx, x + 28, y + h * 0.6, 12, 8, 2, C.ochre);
}

/** The turkey, seen from above and a little to the front: round body, fanned tail, red wattle. */
export function drawTurkey(ctx, t, time) {
  const hop = t.z || 0;
  shadow(ctx, t.x, t.y + 12, 22 - hop * 0.12, 9 - hop * 0.04, 1 - hop / 50);
  ctx.save();
  ctx.translate(t.x, t.y - hop);
  ctx.scale(1.18, 1.18);
  const facing = t.facing;
  const step = t.moving ? Math.sin(time * 14) * 1.6 : Math.sin(time * 2.2) * 0.6;

  // Tail fan: feathers radiate behind the bird, rust and ochre alternating with cream tips.
  for (let i = -2; i <= 2; i += 1) {
    const angle = facing + Math.PI + i * 0.38;
    const len = i === 0 ? 34 : 30 - Math.abs(i) * 2;
    ctx.save();
    ctx.translate(Math.cos(angle) * 20, Math.sin(angle) * 20 + 2);
    ctx.rotate(angle);
    ellipse(ctx, len * 0.45, 0, len * 0.52, 7.5);
    ctx.fillStyle = i % 2 === 0 ? C.rust : C.ochre;
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    fillCircle(ctx, len * 0.92, 0, 4.2, C.cream);
    ctx.restore();
  }

  // Body and wings.
  ellipse(ctx, 0, 2 + step, 19, 16);
  ctx.fillStyle = C.brown;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ellipse(ctx, -9, 5, 7, 9, -0.25);
  ctx.fillStyle = C.brownLight;
  ctx.fill();
  ellipse(ctx, 9, 5, 7, 9, 0.25);
  ctx.fill();
  ellipse(ctx, 0, 9, 9, 6);
  ctx.fillStyle = C.cream;
  ctx.globalAlpha = 0.5;
  ctx.fill();
  ctx.globalAlpha = 1;

  // Legs.
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-6, 15);
  ctx.lineTo(-7, 21 + step);
  ctx.moveTo(6, 15);
  ctx.lineTo(7, 21 - step);
  ctx.stroke();

  // Head, beak, wattle, eye.
  const hx = Math.cos(facing) * 17;
  const hy = Math.sin(facing) * 17 - 3;
  ctx.strokeStyle = C.brown;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(hx, hy);
  ctx.stroke();
  fillCircle(ctx, hx, hy, 9.5, C.brown);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.2;
  circle(ctx, hx, hy, 9.5);
  ctx.stroke();
  const bx = hx + Math.cos(facing) * 11;
  const by = hy + Math.sin(facing) * 11;
  ctx.beginPath();
  ctx.moveTo(hx + Math.cos(facing) * 5, hy + Math.sin(facing) * 5);
  ctx.lineTo(bx + Math.cos(facing) * 6, by + Math.sin(facing) * 6);
  ctx.lineTo(hx + Math.cos(facing) * 5 + Math.cos(facing + 1.6) * 4, hy + Math.sin(facing) * 5 + Math.sin(facing + 1.6) * 4);
  ctx.fillStyle = C.gold;
  ctx.fill();
  fillCircle(ctx, hx + Math.cos(facing) * 5 + Math.cos(facing + 1.9) * 3, hy + Math.sin(facing) * 5 + Math.sin(facing + 1.9) * 3, 3.4, C.red);
  fillCircle(ctx, hx + Math.cos(facing) * 5, hy + Math.sin(facing) * 5 - 3, 2.8, C.cream);
  fillCircle(ctx, hx + Math.cos(facing) * 6, hy + Math.sin(facing) * 6 - 3, 1.5, C.ink);
  ctx.restore();

  if (t.invuln > 0 && Math.floor(t.invuln * 14) % 2 === 0) {
    ctx.save();
    ctx.globalAlpha = 0.3;
    fillCircle(ctx, t.x, t.y - hop, 24, C.cream);
    ctx.restore();
  }
}

/** Just the head of a hiding turkey, peeping over the prop it ducked behind. */
export function drawTurkeyPeek(ctx, spot, time, poke = 0, alert = false) {
  const x = spot.peekX;
  const y = spot.peekY;
  const look = Math.sin(time * 1.7) * (alert ? 5 : 3);
  const breathe = alert ? 0 : Math.sin(time * 2.1) * 1.2;
  ctx.save();
  ctx.translate(x + look, y - poke + breathe);
  ctx.scale(2.0, 2.0);

  // Shoulders and a hint of the fan, crouched behind the prop.
  ellipse(ctx, 0, 14, 19, 10);
  ctx.fillStyle = C.brown;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ellipse(ctx, -14, 17, 6, 9, -0.5);
  ctx.fillStyle = C.rustDark;
  ctx.fill();
  ellipse(ctx, 14, 17, 6, 9, 0.5);
  ctx.fill();

  // Head.
  fillCircle(ctx, 0, -1, 13, C.brown);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  circle(ctx, 0, -1, 13);
  ctx.stroke();

  // Wattle.
  fillCircle(ctx, 0, 13, 4.2, C.red);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.2;
  circle(ctx, 0, 13, 4.2);
  ctx.stroke();

  // Wide eyes that follow the lantern; brows and a sweat bead when the cone passes over.
  fillCircle(ctx, -5.5, -5, 4.4, C.cream);
  fillCircle(ctx, 5.5, -5, 4.4, C.cream);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.2;
  circle(ctx, -5.5, -5, 4.4);
  ctx.stroke();
  circle(ctx, 5.5, -5, 4.4);
  ctx.stroke();
  const pupil = alert ? 2.3 : 1.8;
  fillCircle(ctx, -4.2, -4.4, pupil, C.ink);
  fillCircle(ctx, 6.8, -4.4, pupil, C.ink);
  if (alert) {
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-9.6, -11);
    ctx.lineTo(-2.6, -8);
    ctx.moveTo(9.6, -11);
    ctx.lineTo(2.6, -8);
    ctx.stroke();
    fillCircle(ctx, 15, -14, 3, C.cream);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.2;
    circle(ctx, 15, -14, 3);
    ctx.stroke();
  }

  // Beak.
  ctx.beginPath();
  ctx.moveTo(-4, 3);
  ctx.lineTo(0, 11);
  ctx.lineTo(4, 3);
  ctx.closePath();
  ctx.fillStyle = C.gold;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

/**
 * The farmer: a wide straw hat with a gold crown and dark band, a rust work coat over olive
 * overalls, a cream bib, a red neckerchief and a lantern held out in front. The coat is wider than
 * the hat brim so the body still shows from above and the whole silhouette reads when scaled down.
 */
export function drawFarmer(ctx, f, time) {
  shadow(ctx, f.x, f.y + 26, 34, 11);
  const facing = f.facing;
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(1.5, 1.5);

  // Lantern arm, held clear of the body, and its warm glow.
  const lx = Math.cos(facing) * 34 + Math.cos(facing + Math.PI / 2) * 13;
  const ly = Math.sin(facing) * 34 + Math.sin(facing + Math.PI / 2) * 13;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(Math.cos(facing) * 6, Math.sin(facing) * 6);
  ctx.lineTo(lx, ly);
  ctx.stroke();
  ctx.strokeStyle = C.creamDark;
  ctx.lineWidth = 4.5;
  ctx.stroke();
  const flicker = 0.9 + Math.sin(time * 11 + f.x) * 0.08;
  const glow = ctx.createRadialGradient(lx, ly, 3, lx, ly, 78 * flicker);
  glow.addColorStop(0, 'rgba(255, 216, 128, 0.78)');
  glow.addColorStop(0.45, 'rgba(240, 170, 60, 0.26)');
  glow.addColorStop(1, 'rgba(240, 170, 60, 0)');
  fillCircle(ctx, lx, ly, 78 * flicker, glow);
  fillRR(ctx, lx - 7.5, ly - 8.5, 15, 17, 3.5, C.ink);
  fillRR(ctx, lx - 6, ly - 7, 12, 14, 3, C.rustDark);
  fillCircle(ctx, lx, ly, 4.8, C.gold);
  fillCircle(ctx, lx, ly, 2.3, C.cream);

  // The free arm, out from the shoulder so the silhouette is wider than the hat.
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-18, 5);
  ctx.lineTo(-30, 14);
  ctx.stroke();
  ctx.strokeStyle = C.creamDark;
  ctx.lineWidth = 4.5;
  ctx.stroke();
  fillCircle(ctx, -31, 15, 4.2, C.creamDark);

  // Body: a dark rust work coat with a heavy ink edge, wider than the hat so the coat always shows.
  ellipse(ctx, 0, 6, 24, 18);
  ctx.fillStyle = C.rustDark;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Cream shirt and olive straps on the front of the body, where the brim leaves it showing.
  ellipse(ctx, 0, 13, 11, 8);
  ctx.fillStyle = C.cream;
  ctx.fill();
  ctx.strokeStyle = C.oliveDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-9, 7);
  ctx.lineTo(-4, 15);
  ctx.moveTo(9, 7);
  ctx.lineTo(4, 15);
  ctx.stroke();

  // Red neckerchief, seated on the shirt so it reads against the cream, pointing the way he faces.
  const kx = Math.cos(facing) * 9;
  const ky = Math.sin(facing) * 9 + 15;
  ctx.save();
  ctx.translate(kx, ky);
  ctx.rotate(facing);
  ctx.beginPath();
  ctx.moveTo(-9, -4.5);
  ctx.lineTo(9, -4.5);
  ctx.lineTo(0, 8.5);
  ctx.closePath();
  ctx.fillStyle = C.red;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  fillCircle(ctx, -1.5, 0, 1.8, C.cream);
  ctx.restore();

  // Head, peeking out past the brim toward the facing.
  const fx = Math.cos(facing) * 18;
  const fy = Math.sin(facing) * 18 + 3;
  fillCircle(ctx, fx, fy, 7.8, '#e8b88f');
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.8;
  circle(ctx, fx, fy, 7.8);
  ctx.stroke();

  // Straw hat: ochre brim, gold crown and dark band, nudged toward the head.
  const hx = Math.cos(facing) * 3;
  const hy = Math.sin(facing) * 3 - 7;
  ellipse(ctx, hx, hy, 18, 13);
  ctx.fillStyle = C.ochre;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3;
  ctx.stroke();
  ellipse(ctx, hx, hy, 13.5, 9.5);
  ctx.strokeStyle = 'rgba(122,88,52,0.28)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  fillCircle(ctx, hx, hy, 11, C.gold);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.6;
  circle(ctx, hx, hy, 11);
  ctx.stroke();
  ctx.strokeStyle = C.rustDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(hx, hy, 8.8, 0, TAU);
  ctx.stroke();
  fillCircle(ctx, hx, hy, 6, C.gold);
  fillCircle(ctx, hx - 2.2, hy - 2.2, 2.2, 'rgba(255, 248, 226, 0.75)');

  // Eyes on the bit of face the brim leaves showing.
  fillCircle(ctx, fx + Math.cos(facing) * 2.5, fy + Math.sin(facing) * 2.5 - 2, 1.7, C.ink);
  fillCircle(ctx, fx + Math.cos(facing) * 2.5 + Math.cos(facing - 1.2) * 4.7, fy + Math.sin(facing) * 2.5 + Math.sin(facing - 1.2) * 4.7 - 2, 1.7, C.ink);
  ctx.restore();
}

/** A shout or thought bubble above a character: "!", "?" or "..." */
export function drawBubble(ctx, x, y, mark, tint = C.cream, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = tint;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.5;
  rr(ctx, -16, -22, 32, 26, 9);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-4, 3);
  ctx.lineTo(0, 10);
  ctx.lineTo(5, 3);
  ctx.fillStyle = tint;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = C.rustDark;
  ctx.font = '900 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(mark, 0, -9);
  ctx.restore();
}
