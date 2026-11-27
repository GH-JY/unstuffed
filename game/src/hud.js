// The HUD band across the top: hearts, score, stage, stamina, corn, the gobble cooldown and a
// compass arrow toward the exit. Everything is sized to stay readable when the frame is scaled down.
import { C, TAU, clamp, drawHeart, drawCornIcon, fillRR, circle, rr } from './art.js';

function panel(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, 104);
  grad.addColorStop(0, '#4a2f1d');
  grad.addColorStop(0.7, '#392416');
  grad.addColorStop(1, '#2b1a12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 104);
  ctx.strokeStyle = 'rgba(245,231,201,0.1)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 7; i += 1) {
    const y = 14 + i * 12;
    const x = (i * 231) % 900;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 60 + ((i * 53) % 90), y + 1);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(245,231,201,0.14)';
  ctx.fillRect(0, 0, 1280, 2);
  ctx.fillStyle = C.ochre;
  ctx.globalAlpha = 0.5;
  ctx.fillRect(0, 100, 1280, 1.5);
  ctx.globalAlpha = 1;
  ctx.fillStyle = C.ink;
  ctx.fillRect(0, 101, 1280, 3);
}

function staminaColor(ratio) {
  if (ratio > 0.5) return '#a8ae56';
  if (ratio > 0.25) return C.gold;
  return C.red;
}

export function drawHud(ctx, state, time, muted) {
  const t = state.turkey;
  panel(ctx);

  // Stage chip and name.
  fillRR(ctx, 22, 19, 46, 38, 9, C.rust);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.5;
  rr(ctx, 22, 19, 46, 38, 9);
  ctx.stroke();
  ctx.fillStyle = C.cream;
  ctx.font = '900 25px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(state.stageIndex + 1), 45, 39);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '800 27px Verdana, sans-serif';
  ctx.fillStyle = C.cream;
  ctx.fillText(state.stage.name.toUpperCase(), 82, 48);
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(88 + i * 16, 63, 4.5, 0, TAU);
    ctx.fillStyle = i < state.stageIndex ? C.olive : i === state.stageIndex ? C.gold : 'rgba(245,231,201,0.25)';
    ctx.fill();
  }

  // Hearts.
  for (let i = 0; i < 3; i += 1) {
    drawHeart(ctx, 790 + i * 44, 42, 34, i < state.lives);
  }

  // Score.
  ctx.textAlign = 'right';
  ctx.fillStyle = C.ochre;
  ctx.font = '700 13px Verdana, sans-serif';
  ctx.fillText('SCORE', 1248, 30);
  ctx.fillStyle = C.cream;
  ctx.font = '900 34px Verdana, sans-serif';
  ctx.fillText(String(state.score), 1248, 64);
  ctx.textAlign = 'left';

  // Stamina.
  ctx.fillStyle = C.creamDark;
  ctx.font = '700 12px Verdana, sans-serif';
  ctx.fillText('STAMINA', 24, 82);
  fillRR(ctx, 88, 70, 182, 16, 8, '#221610');
  const ratio = clamp(t.stamina / 100, 0, 1);
  if (ratio > 0.001) {
    fillRR(ctx, 90, 72, Math.max(6, 178 * ratio), 12, 6, staminaColor(ratio));
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  rr(ctx, 88, 70, 182, 16, 8);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(43,26,18,0.3)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(88 + (182 * i) / 4, 72);
    ctx.lineTo(88 + (182 * i) / 4, 84);
    ctx.stroke();
  }

  // Corn.
  drawCornIcon(ctx, 302, 84, 26);
  ctx.fillStyle = C.cream;
  ctx.font = '900 24px Verdana, sans-serif';
  ctx.fillText(`x${state.cornCount}`, 322, 94);

  // Gobble decoy: ready, cooling, or queued.
  const ready = state.gobbleCd <= 0;
  const gx = 410;
  const gy = 82;
  circle(ctx, gx, gy, 11);
  ctx.fillStyle = '#221610';
  ctx.fill();
  ctx.strokeStyle = ready ? C.gold : 'rgba(245,231,201,0.3)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(gx, gy, 15, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - state.gobbleCd / 6));
  ctx.strokeStyle = ready ? C.gold : C.ochre;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = ready ? C.gold : C.creamDark;
  ctx.font = ready ? '800 14px Verdana, sans-serif' : '700 14px Verdana, sans-serif';
  ctx.fillText(ready ? 'GOBBLE READY' : `GOBBLE ${state.gobbleCd.toFixed(1)}s`, gx + 24, gy + 6);

  // Exit compass.
  const exitX = state.stage.exitX;
  const exitY = state.stage.exitY;
  const dist = Math.hypot(exitX - t.x, exitY - t.y);
  const near = dist < 170;
  circle(ctx, 1214, 80, 22);
  ctx.fillStyle = '#221610';
  ctx.fill();
  ctx.strokeStyle = near ? C.gold : 'rgba(245,231,201,0.35)';
  ctx.lineWidth = near ? 3 : 2;
  ctx.stroke();
  const aim = Math.atan2(exitY - t.y, exitX - t.x);
  ctx.save();
  ctx.translate(1214, 80);
  ctx.rotate(aim);
  ctx.beginPath();
  ctx.moveTo(13, 0);
  ctx.lineTo(-7, -8);
  ctx.lineTo(-3, 0);
  ctx.lineTo(-7, 8);
  ctx.closePath();
  ctx.fillStyle = near ? C.gold : C.ochre;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = C.creamDark;
  ctx.font = '700 10px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EXIT', 1214, 48);
  ctx.textAlign = 'left';

  if (muted) {
    ctx.fillStyle = C.rust;
    ctx.font = '800 13px Verdana, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('MUTED (M)', 1248, 92);
    ctx.textAlign = 'left';
  }
}
