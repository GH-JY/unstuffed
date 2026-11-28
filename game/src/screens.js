// Title, pause and the two end screens. These paint over the whole 1280x720 frame: autumn skies,
// a big readable logo, the controls, and score breakdowns you can read from across the room.
import {
  C, drawPumpkin, drawTurkey, drawHayBale, drawCornIcon, fillRR, rr, fillCircle, circle, ellipse, shadow,
} from './art.js';

export function formatTime(seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function sky(ctx, top, mid, bottom, height = 720) {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, top);
  grad.addColorStop(0.55, mid);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
}

function sun(ctx, x, y, r) {
  const glow = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 3.4);
  glow.addColorStop(0, 'rgba(255, 240, 200, 0.85)');
  glow.addColorStop(0.4, 'rgba(249, 219, 143, 0.35)');
  glow.addColorStop(1, 'rgba(249, 219, 143, 0)');
  fillCircle(ctx, x, y, r * 3.4, glow);
  fillCircle(ctx, x, y, r, '#f8ecd0');
}

function hills(ctx, baseY, color, lift) {
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, baseY);
  ctx.quadraticCurveTo(240, baseY - lift, 480, baseY + 14);
  ctx.quadraticCurveTo(760, baseY + 44, 1010, baseY - lift * 0.7);
  ctx.quadraticCurveTo(1160, baseY - lift * 1.1, 1280, baseY - 6);
  ctx.lineTo(1280, 720);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function fence(ctx, y) {
  ctx.save();
  ctx.strokeStyle = C.woodDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-20, y);
  ctx.lineTo(1300, y - 4);
  ctx.moveTo(-20, y + 22);
  ctx.lineTo(1300, y + 18);
  ctx.stroke();
  for (let x = 30; x < 1280; x += 86) {
    ctx.fillStyle = C.wood;
    fillRR(ctx, x, y - 14, 12, 58, 3, C.wood);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    rr(ctx, x, y - 14, 12, 58, 3);
    ctx.stroke();
  }
  ctx.restore();
}

function barn(ctx, x, y, w, h) {
  ctx.save();
  shadow(ctx, x + w / 2, y + h + 6, w * 0.5, 10);
  ctx.fillStyle = C.rustDark;
  ctx.fillRect(x, y + h * 0.34, w, h * 0.66);
  ctx.beginPath();
  ctx.moveTo(x - 22, y + h * 0.34);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w + 22, y + h * 0.34);
  ctx.closePath();
  ctx.fillStyle = C.deep;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3;
  ctx.stroke();
  fillRR(ctx, x + w * 0.34, y + h * 0.55, w * 0.32, h * 0.45, 3, C.woodDark);
  ctx.strokeStyle = C.creamDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.34, y + h * 0.55);
  ctx.lineTo(x + w * 0.66, y + h);
  ctx.moveTo(x + w * 0.66, y + h * 0.55);
  ctx.lineTo(x + w * 0.34, y + h);
  ctx.stroke();
  fillRR(ctx, x + w * 0.08, y + h * 0.44, w * 0.16, w * 0.16, 3, C.deep);
  fillRR(ctx, x + w * 0.76, y + h * 0.44, w * 0.16, w * 0.16, 3, C.deep);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x, y + h * 0.34, w, h * 0.66);
  ctx.restore();
}

function leaves(ctx, time, count, tint) {
  for (let i = 0; i < count; i += 1) {
    const drift = Math.sin(time * 0.7 + i * 1.7) * 26;
    const x = ((i * 149 + Math.sin(time * 0.3 + i) * 40) % 1320 + 1320) % 1320 - 20;
    const y = ((i * 97 + time * (12 + (i % 5) * 6)) % 760) - 20;
    ctx.save();
    ctx.translate(x + drift, y);
    ctx.rotate(time * (0.6 + (i % 3) * 0.4) + i);
    ctx.globalAlpha = 0.55;
    ellipse(ctx, 0, 0, 7 - (i % 3), 3.4);
    ctx.fillStyle = i % 3 === 0 ? C.ochre : i % 3 === 1 ? tint : C.rust;
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

/* ------------------------------------------------------------------------- grades */

/** S/A/B/C from the score and how deep the run got: a quick, readable verdict beside the score. */
export function gradeFor(state) {
  const index = state.escaped ? 2 : state.stageIndex;
  const cut = index >= 2 ? [6000, 4400, 2800] : index === 1 ? [4200, 3000, 1800] : [2600, 1800, 1000];
  if (state.score >= cut[0]) return 'S';
  if (state.score >= cut[1]) return 'A';
  if (state.score >= cut[2]) return 'B';
  return 'C';
}

function gradeBadge(ctx, x, y, grade) {
  const color = grade === 'S' ? C.gold : grade === 'A' ? C.olive : grade === 'B' ? C.ochre : C.brown;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.06);
  fillCircle(ctx, 0, 0, 44, C.cream);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 4;
  circle(ctx, 0, 0, 44);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  circle(ctx, 0, 0, 34);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = '900 50px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(grade, 0, 3);
  ctx.restore();
}

function newBestStamp(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.12);
  fillRR(ctx, -72, -26, 144, 52, 10, C.gold);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3;
  rr(ctx, -72, -26, 144, 52, 10);
  ctx.stroke();
  ctx.strokeStyle = C.rustDark;
  ctx.lineWidth = 2;
  rr(ctx, -64, -18, 128, 36, 7);
  ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.font = '900 20px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('NEW BEST', 0, 2);
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
}

function drawEndBadges(ctx, state) {
  gradeBadge(ctx, 846, 330, gradeFor(state));
  if (state.newBest) newBestStamp(ctx, 452, 332);
  ctx.textAlign = 'center';
}

/* ------------------------------------------------------------------------- title */

function titleBackdrop(ctx, time) {
  sky(ctx, '#f7e8c6', '#ecc887', '#d99a33');
  sun(ctx, 986, 150, 56);
  hills(ctx, 470, '#9a945a', 70);
  hills(ctx, 520, '#7d833f', 54);
  ctx.fillStyle = '#6c7436';
  ctx.fillRect(0, 620, 1280, 100);
  barn(ctx, 96, 300, 250, 250);
  fence(ctx, 520);
  for (let i = 0; i < 8; i += 1) {
    const x = 40 + i * 165;
    drawPumpkin(ctx, x + (i % 2) * 22, 600 + (i % 3) * 14, 16 + (i % 3) * 4, i * 0.4);
  }
  drawHayBale(ctx, 1090, 540, 96, 64);
  drawHayBale(ctx, 1160, 500, 78, 52);
  leaves(ctx, time, 22, C.olive);
  // A couple of corn stalks, hand-drawn.
  ctx.save();
  ctx.strokeStyle = C.oliveDark;
  ctx.lineWidth = 5;
  for (const [x, y] of [[300, 610], [1010, 590]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 10, y - 60, x - 4, y - 110);
    ctx.stroke();
    ctx.fillStyle = C.olive;
    ellipse(ctx, x - 20, y - 70, 20, 7, -0.5);
    ctx.fill();
    ellipse(ctx, x + 18, y - 88, 20, 7, 0.5);
    ctx.fill();
    ctx.fillStyle = C.gold;
    ellipse(ctx, x - 2, y - 112, 7, 17);
    ctx.fill();
  }
  ctx.restore();
}

export function drawTitle(ctx, time, best, muted) {
  titleBackdrop(ctx, time);

  // Big bird on the lawn, in three-quarter view so the fan, beak and wattle all read.
  ctx.save();
  ctx.translate(648, 412);
  ctx.scale(2.0, 2.0);
  drawTurkey(ctx, { x: 0, y: 0, facing: -0.42, z: 0, moving: false, invuln: 0 }, time);
  ctx.restore();

  // Logo.
  ctx.textAlign = 'center';
  ctx.fillStyle = C.deep;
  ctx.font = '700 24px Verdana, sans-serif';
  ctx.fillText('A THANKSGIVING ESCAPE', 640, 90);
  ctx.save();
  ctx.translate(640, 196);
  ctx.font = '900 104px Georgia, serif';
  ctx.textAlign = 'center';
  // A tight keyline and a 3px drop keep the logo crisp when the sheet is shown at 256 px wide.
  ctx.lineJoin = 'round';
  ctx.lineWidth = 10;
  ctx.strokeStyle = C.ink;
  ctx.strokeText('THE UNSTUFFED', 3, 4);
  ctx.fillStyle = C.rustDark;
  ctx.fillText('THE UNSTUFFED', 3, 4);
  ctx.strokeText('THE UNSTUFFED', 0, 0);
  ctx.fillStyle = C.cream;
  ctx.fillText('THE UNSTUFFED', 0, 0);
  ctx.restore();

  // Tagline: bigger, darker and haloed so it survives the thumbnail.
  ctx.font = 'italic 900 35px Georgia, serif';
  ctx.lineWidth = 7;
  ctx.strokeStyle = 'rgba(250, 238, 210, 0.92)';
  ctx.strokeText('One turkey. Three rooms. Dinner is coming.', 640, 256);
  ctx.fillStyle = C.deep;
  ctx.fillText('One turkey. Three rooms. Dinner is coming.', 640, 256);

  // Best score and mute state.
  fillRR(ctx, 1046, 26, 214, 40, 10, 'rgba(43,26,18,0.55)');
  ctx.fillStyle = C.cream;
  ctx.font = '800 16px Verdana, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(best > 0 ? `BEST SCORE ${best}` : 'NO BEST SCORE YET', 1246, 52);
  if (muted) {
    ctx.fillStyle = C.ochre;
    ctx.font = '800 14px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('MUTED (M)', 40, 52);
  }
  ctx.textAlign = 'center';

  // Controls.
  fillRR(ctx, 130, 536, 1020, 116, 18, 'rgba(43,26,18,0.82)');
  ctx.strokeStyle = C.ochre;
  ctx.lineWidth = 2.5;
  rr(ctx, 130, 536, 1020, 116, 18);
  ctx.stroke();
  ctx.fillStyle = C.cream;
  ctx.font = '700 18px Verdana, sans-serif';
  ctx.fillText('WASD / ARROWS  move      SHIFT  sprint      SPACE  hop      E  hide', 640, 580);
  ctx.fillStyle = C.creamDark;
  ctx.fillText('CLICK  gobble decoy      ESC  pause      R  restart      M  mute', 640, 614);

  const blink = 0.55 + 0.45 * Math.sin(time * 3.2);
  ctx.globalAlpha = blink;
  ctx.fillStyle = C.deep;
  ctx.font = '900 28px Georgia, serif';
  ctx.fillText('PRESS SPACE TO START', 640, 694);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

/* ------------------------------------------------------------------------- pause */

export function drawPause(ctx, state, muted) {
  ctx.fillStyle = 'rgba(24, 15, 10, 0.66)';
  ctx.fillRect(0, 0, 1280, 720);
  fillRR(ctx, 356, 214, 568, 292, 20, 'rgba(43,26,18,0.96)');
  ctx.strokeStyle = C.ochre;
  ctx.lineWidth = 3;
  rr(ctx, 356, 214, 568, 292, 20);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = C.cream;
  ctx.font = '900 58px Georgia, serif';
  ctx.fillText('PAUSED', 640, 302);
  ctx.fillStyle = C.creamDark;
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText('The farmer will wait. Probably.', 640, 340);
  ctx.font = '700 16px Verdana, sans-serif';
  ctx.fillStyle = C.cream;
  ctx.fillText(`STAGE ${state.stageIndex + 1}  ·  ${state.stage.name.toUpperCase()}  ·  SCORE ${state.score}`, 640, 386);
  ctx.fillStyle = C.gold;
  ctx.font = '800 18px Verdana, sans-serif';
  ctx.fillText('ESC  RESUME        R  RESTART        M  MUTE', 640, 448);
  ctx.fillStyle = C.creamDark;
  ctx.font = '700 13px Verdana, sans-serif';
  ctx.fillText(muted ? 'SOUND IS OFF' : 'SOUND IS ON', 640, 482);
  ctx.textAlign = 'left';
}

/* ------------------------------------------------------------------------- ends */

function drawConfetti(ctx, time) {
  const colors = [C.rust, C.gold, C.olive, C.cream, C.ochre];
  for (let i = 0; i < 46; i += 1) {
    const x = ((i * 211 + Math.sin(time * 1.4 + i) * 24) % 1320 + 1320) % 1320 - 20;
    const y = ((i * 137 + time * 26) % 760) - 20;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 2 + i);
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(-6, -3, 12, 6);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function endBackdrop(ctx, escaped, time) {
  if (escaped) {
    sky(ctx, '#fbeed2', '#f2c97e', '#d99a33');
    sun(ctx, 1020, 150, 62);
    hills(ctx, 520, '#9a945a', 60);
    hills(ctx, 570, '#7d833f', 42);
    ctx.fillStyle = '#6c7436';
    ctx.fillRect(0, 660, 1280, 60);
    fence(ctx, 600);
    barn(ctx, 940, 380, 190, 190);
    drawConfetti(ctx, time);
    leaves(ctx, time, 12, C.olive);
  } else {
    sky(ctx, '#40281a', '#2b1a12', '#1a100b');
    const moon = ctx.createRadialGradient(230, 150, 20, 230, 150, 210);
    moon.addColorStop(0, 'rgba(217,154,51,0.32)');
    moon.addColorStop(1, 'rgba(217,154,51,0)');
    fillCircle(ctx, 230, 150, 210, moon);
    fillCircle(ctx, 230, 150, 40, 'rgba(245,231,201,0.85)');
    ctx.fillStyle = '#1d130d';
    ctx.beginPath();
    ctx.moveTo(0, 720);
    ctx.lineTo(0, 560);
    ctx.lineTo(210, 470);
    ctx.lineTo(420, 560);
    ctx.lineTo(640, 500);
    ctx.lineTo(900, 580);
    ctx.lineTo(1120, 500);
    ctx.lineTo(1280, 560);
    ctx.lineTo(1280, 720);
    ctx.closePath();
    ctx.fill();
    // Lantern light spilling in from the left.
    const lamp = ctx.createRadialGradient(100, 400, 30, 100, 400, 360);
    lamp.addColorStop(0, 'rgba(233,185,78,0.22)');
    lamp.addColorStop(1, 'rgba(233,185,78,0)');
    fillCircle(ctx, 100, 400, 360, lamp);
    leaves(ctx, time, 16, C.creamDark);
  }
  const vignette = ctx.createRadialGradient(640, 380, 300, 640, 360, 760);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(20,12,8,0.55)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 1280, 720);
}

/** The back door, swung open onto the dawn — clear of the card, with light spilling out. */
function drawBackDoor(ctx) {
  const x = 44;
  const y = 292;
  const w = 208;
  const h = 332;
  const ix = x + 15;
  const iy = y + 15;
  const iw = w - 30;
  const ih = h - 30;

  // Dawn light spilling out of the open doorway onto the floor.
  const cx = ix + iw * 0.55;
  const cy = iy + ih * 0.6;
  const spill = ctx.createRadialGradient(cx, cy, 20, cx, cy, 330);
  spill.addColorStop(0, 'rgba(255, 241, 200, 0.55)');
  spill.addColorStop(0.5, 'rgba(255, 216, 140, 0.2)');
  spill.addColorStop(1, 'rgba(255, 216, 140, 0)');
  fillCircle(ctx, cx, cy, 330, spill);

  // Frame.
  fillRR(ctx, x, y, w, h, 10, C.woodDark);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 4;
  rr(ctx, x, y, w, h, 10);
  ctx.stroke();

  // The morning beyond: sky, sun, two hills and the track out.
  ctx.save();
  rr(ctx, ix, iy, iw, ih, 5);
  ctx.clip();
  const dawn = ctx.createLinearGradient(0, iy, 0, iy + ih);
  dawn.addColorStop(0, '#fff2cd');
  dawn.addColorStop(0.4, '#f9cf82');
  dawn.addColorStop(0.74, '#e7a24b');
  dawn.addColorStop(1, '#c67c31');
  ctx.fillStyle = dawn;
  ctx.fillRect(ix, iy, iw, ih);
  fillCircle(ctx, ix + iw * 0.66, iy + ih * 0.28, 28, 'rgba(255, 252, 236, 0.95)');
  ctx.fillStyle = '#a39a5d';
  ctx.beginPath();
  ctx.moveTo(ix, iy + ih * 0.66);
  ctx.quadraticCurveTo(ix + iw * 0.3, iy + ih * 0.54, ix + iw * 0.62, iy + ih * 0.68);
  ctx.quadraticCurveTo(ix + iw * 0.84, iy + ih * 0.76, ix + iw, iy + ih * 0.64);
  ctx.lineTo(ix + iw, iy + ih);
  ctx.lineTo(ix, iy + ih);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7d833f';
  ctx.beginPath();
  ctx.moveTo(ix, iy + ih * 0.82);
  ctx.quadraticCurveTo(ix + iw * 0.36, iy + ih * 0.7, ix + iw * 0.7, iy + ih * 0.84);
  ctx.quadraticCurveTo(ix + iw * 0.9, iy + ih * 0.9, ix + iw, iy + ih * 0.8);
  ctx.lineTo(ix + iw, iy + ih);
  ctx.lineTo(ix, iy + ih);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(250, 226, 168, 0.85)';
  ctx.beginPath();
  ctx.moveTo(ix + iw * 0.42, iy + ih);
  ctx.lineTo(ix + iw * 0.52, iy + ih * 0.8);
  ctx.lineTo(ix + iw * 0.62, iy + ih * 0.8);
  ctx.lineTo(ix + iw * 0.72, iy + ih);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Inner frame highlight.
  ctx.strokeStyle = 'rgba(255, 246, 219, 0.7)';
  ctx.lineWidth = 2;
  rr(ctx, ix, iy, iw, ih, 5);
  ctx.stroke();

  // The door leaf, swung open into the opening, with panels and a brass knob.
  const lw = 56;
  ctx.beginPath();
  ctx.moveTo(ix, iy);
  ctx.lineTo(ix + lw, iy + 13);
  ctx.lineTo(ix + lw, iy + ih - 8);
  ctx.lineTo(ix, iy + ih);
  ctx.closePath();
  ctx.fillStyle = '#6b4a2f';
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(30, 17, 10, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ix + 10, iy + 16);
  ctx.lineTo(ix + lw - 10, iy + 26);
  ctx.lineTo(ix + lw - 10, iy + ih * 0.46);
  ctx.lineTo(ix + 10, iy + ih * 0.44);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ix + 10, iy + ih * 0.53);
  ctx.lineTo(ix + lw - 10, iy + ih * 0.54);
  ctx.lineTo(ix + lw - 10, iy + ih - 26);
  ctx.lineTo(ix + 10, iy + ih - 22);
  ctx.closePath();
  ctx.stroke();
  fillCircle(ctx, ix + lw - 12, iy + ih * 0.52, 4.4, C.gold);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.4;
  circle(ctx, ix + lw - 12, iy + ih * 0.52, 4.4);
  ctx.stroke();

  // Threshold step.
  fillRR(ctx, x + 2, y + h - 12, w - 4, 12, 4, '#9c6b3c');
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  rr(ctx, x + 2, y + h - 12, w - 4, 12, 4);
  ctx.stroke();
}

function statColumn(ctx, x, label, value, icon) {
  ctx.textAlign = 'center';
  ctx.fillStyle = C.ochre;
  ctx.font = '800 13px Verdana, sans-serif';
  ctx.fillText(label, x, 414);
  ctx.fillStyle = C.deep;
  ctx.font = '900 30px Verdana, sans-serif';
  ctx.fillText(value, x, 450);
  if (icon) icon(x);
  ctx.textAlign = 'left';
}

function panelAndTitle(ctx, title, color, subtitle) {
  shadow(ctx, 640, 650, 360, 20);
  fillRR(ctx, 292, 126, 696, 516, 22, C.cream);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 5;
  rr(ctx, 292, 126, 696, 516, 22);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  rr(ctx, 304, 138, 672, 490, 16);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.font = '900 68px Georgia, serif';
  ctx.lineWidth = 6;
  ctx.strokeStyle = C.ink;
  ctx.strokeText(title, 640, 218);
  ctx.fillText(title, 640, 218);
  ctx.fillStyle = C.deep;
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText(subtitle, 640, 252);
  ctx.strokeStyle = 'rgba(101,67,42,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(370, 272);
  ctx.lineTo(910, 272);
  ctx.stroke();
}

function promptAndBest(ctx, time, state, best) {
  const blink = 0.6 + 0.4 * Math.sin(time * 3.4);
  ctx.globalAlpha = blink;
  ctx.textAlign = 'center';
  ctx.fillStyle = C.deep;
  ctx.font = '900 26px Georgia, serif';
  ctx.fillText('R  TO RUN AGAIN', 640, 552);
  ctx.globalAlpha = 1;
  ctx.fillStyle = C.brown;
  ctx.font = '700 13px Verdana, sans-serif';
  ctx.fillText('or press SPACE', 640, 576);
  ctx.fillStyle = C.rustDark;
  ctx.font = '800 15px Verdana, sans-serif';
  ctx.fillText('RUN AGAIN TO BEAT ' + Math.max(best, state.score), 640, 606);
  ctx.textAlign = 'left';
}

export function drawEscaped(ctx, state, time, best) {
  endBackdrop(ctx, true, time);
  drawBackDoor(ctx);
  panelAndTitle(ctx, 'ESCAPED!', C.oliveDark, 'Out the back door and into the morning.');
  ctx.textAlign = 'center';
  ctx.fillStyle = C.ochre;
  ctx.font = '800 14px Verdana, sans-serif';
  ctx.fillText('FINAL SCORE', 640, 306);
  ctx.fillStyle = C.deep;
  ctx.font = '900 64px Georgia, serif';
  ctx.fillText(String(state.score), 640, 368);
  drawEndBadges(ctx, state);
  statColumn(ctx, 420, 'CORN', `${state.cornCount}`, (x) => {
    drawCornIcon(ctx, x - 34, 440, 24);
  });
  statColumn(ctx, 640, 'TIME', formatTime(state.time));
  statColumn(ctx, 860, 'HEARTS', `${state.lives} / 3`);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.oliveDark;
  ctx.font = '800 16px Verdana, sans-serif';
  ctx.fillText(`TIME BONUS +${state.timeBonus}     HEART BONUS +${state.heartBonus}`, 640, 492);
  promptAndBest(ctx, time, state, best);
  ctx.textAlign = 'left';
}

export function drawCaught(ctx, state, time, best) {
  endBackdrop(ctx, false, time);
  const reason = state.caught === 'grabbed'
    ? 'He got you by the drumsticks.'
    : 'You ran clean out of hearts.';
  panelAndTitle(ctx, 'CAUGHT!', C.rust, reason);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.ochre;
  ctx.font = '800 14px Verdana, sans-serif';
  ctx.fillText('SCORE', 640, 306);
  ctx.fillStyle = C.deep;
  ctx.font = '900 64px Georgia, serif';
  ctx.fillText(String(state.score), 640, 368);
  drawEndBadges(ctx, state);
  statColumn(ctx, 420, 'CORN', `${state.cornCount}`);
  statColumn(ctx, 640, 'TIME', formatTime(state.time));
  statColumn(ctx, 860, 'STAGE', `${state.stageIndex + 1} / 3`);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.rustDark;
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText('The oven is already warm.', 640, 492);
  promptAndBest(ctx, time, state, best);
  ctx.textAlign = 'left';
}
