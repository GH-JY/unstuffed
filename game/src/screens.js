// Title, pause and the two end screens. These paint over the whole 1280x720 frame: autumn skies,
// a big readable logo, the controls, and score breakdowns you can read from across the room.
import {
  C, drawPumpkin, drawTurkey, drawHayBale, drawCornIcon, fillRR, rr, fillCircle, ellipse, shadow,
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
  ctx.lineWidth = 12;
  ctx.strokeStyle = C.ink;
  ctx.strokeText('THE UNSTUFFED', 6, 8);
  ctx.strokeText('THE UNSTUFFED', 0, 0);
  ctx.fillStyle = C.rust;
  ctx.fillText('THE UNSTUFFED', 6, 8);
  ctx.fillStyle = C.cream;
  ctx.fillText('THE UNSTUFFED', 0, 0);
  ctx.restore();

  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillStyle = C.deep;
  ctx.fillText('One turkey. Three rooms. Dinner is coming.', 640, 250);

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
    // The back door, open onto the morning.
    fillRR(ctx, 170, 300, 190, 300, 8, C.woodDark);
    fillRR(ctx, 186, 316, 158, 284, 5, '#f7e8c6');
    const glow = ctx.createRadialGradient(265, 458, 20, 265, 458, 170);
    glow.addColorStop(0, 'rgba(255, 246, 218, 0.95)');
    glow.addColorStop(1, 'rgba(255, 246, 218, 0)');
    fillCircle(ctx, 265, 458, 170, glow);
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
  shadow(ctx, 640, 632, 360, 20);
  fillRR(ctx, 292, 126, 696, 496, 22, C.cream);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 5;
  rr(ctx, 292, 126, 696, 496, 22);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  rr(ctx, 304, 138, 672, 472, 16);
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

function promptAndBest(ctx, time, best) {
  const blink = 0.6 + 0.4 * Math.sin(time * 3.4);
  ctx.globalAlpha = blink;
  ctx.textAlign = 'center';
  ctx.fillStyle = C.deep;
  ctx.font = '900 26px Georgia, serif';
  ctx.fillText('R  TO RUN AGAIN', 640, 552);
  ctx.globalAlpha = 1;
  ctx.fillStyle = C.brown;
  ctx.font = '700 13px Verdana, sans-serif';
  ctx.fillText('or press SPACE', 640, 578);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.rustDark;
  ctx.font = '800 15px Verdana, sans-serif';
  ctx.fillText(best > 0 ? `BEST SCORE ${best}` : 'YOUR FIRST RUN IS THE START OF SOMETHING', 640, 608);
  ctx.textAlign = 'left';
}

export function drawEscaped(ctx, state, time, best) {
  endBackdrop(ctx, true, time);
  panelAndTitle(ctx, 'ESCAPED!', C.oliveDark, 'Out the back door and into the morning.');
  ctx.textAlign = 'center';
  ctx.fillStyle = C.ochre;
  ctx.font = '800 14px Verdana, sans-serif';
  ctx.fillText('FINAL SCORE', 640, 306);
  ctx.fillStyle = C.deep;
  ctx.font = '900 64px Georgia, serif';
  ctx.fillText(String(state.score), 640, 368);
  statColumn(ctx, 420, 'CORN', `${state.cornCount}`, (x) => {
    drawCornIcon(ctx, x - 34, 440, 24);
  });
  statColumn(ctx, 640, 'TIME', formatTime(state.time));
  statColumn(ctx, 860, 'HEARTS', `${state.lives} / 3`);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.oliveDark;
  ctx.font = '800 16px Verdana, sans-serif';
  ctx.fillText(`TIME BONUS +${state.timeBonus}     HEART BONUS +${state.heartBonus}`, 640, 492);
  promptAndBest(ctx, time, best);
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
  statColumn(ctx, 420, 'CORN', `${state.cornCount}`);
  statColumn(ctx, 640, 'TIME', formatTime(state.time));
  statColumn(ctx, 860, 'STAGE', `${state.stageIndex + 1} / 3`);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.rustDark;
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText('The oven is already warm.', 640, 492);
  promptAndBest(ctx, time, best);
  ctx.textAlign = 'left';
}
