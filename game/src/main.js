// Boot, the fixed-step loop and the screen flow: title, play, pause, caught, escaped. It owns the
// input edges, the sound board, the guarded best score and the tiny debug surface the QA script uses.
import { STEP, MUTE_KEY, SHOT_SEED, ROOM } from './config.js';
import { createWorld, EV } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { drawGame } from './render.js';
import { drawHud } from './hud.js';
import { drawTitle, drawPause, drawCaught, drawEscaped } from './screens.js';
import { shotRequested, shotName, runShot } from './shots.js';
import { startChase } from './farmer.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(window.location.search);

if (shotRequested()) {
  const seed = Number.parseInt(params.get('seed') ?? '', 10);
  runShot(shotName(), Number.isInteger(seed) ? seed : SHOT_SEED, ctx);
} else {
  boot();
}

function boot() {
  const input = createInput(canvas);
  const audio = createAudio();
  const world = createWorld();
  const best = { value: world.readBest() };
  let muted = false;
  try {
    muted = window.localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    muted = false;
  }
  audio.setMuted(muted);

  let mode = 'title';
  let visual = 0;
  let lastRunSeed = 1;
  const pending = { hop: false, hide: false, gobble: null };
  let acc = 0;
  let last = performance.now();

  function announce(message) {
    if (statusEl) statusEl.textContent = message;
  }

  function saveMuted() {
    try {
      window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    } catch {
      // Private mode or a locked-down browser: the game simply forgets the setting.
    }
  }

  function toggleMute() {
    muted = !muted;
    audio.setMuted(muted);
    saveMuted();
    audio.click();
    announce(muted ? 'Sound muted.' : 'Sound on.');
  }

  function saveBest() {
    if (world.state.score > best.value) {
      best.value = world.state.score;
      try {
        window.localStorage.setItem('unstuffedBestScore', String(best.value));
      } catch {
        // Best score is a nice-to-have; a guarded failure costs nothing.
      }
      return true;
    }
    return false;
  }

  function startRun(seed) {
    lastRunSeed = (seed ?? ((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0)) >>> 0;
    world.reset(lastRunSeed);
    acc = 0;
    pending.hop = false;
    pending.hide = false;
    pending.gobble = null;
    mode = 'play';
    announce(`Stage 1: The Farmyard. Find the gate.`);
  }

  function finishRun(kind) {
    mode = kind;
    const record = saveBest();
    world.state.newBest = record;
    audio.setMuted(muted);
    if (kind === 'caught') {
      audio.lose();
      announce(`Caught! Score ${world.state.score}. Press R to run again.`);
    } else {
      announce(`Escaped! Score ${world.state.score}${record ? ', a new best' : ''}. Press R to run again.`);
    }
  }

  function playSound(name) {
    if (name === 'pickup') audio.pickup(false);
    else if (name === 'golden') audio.pickup(true);
    else if (name === 'spotted') audio.spotted();
    else if (name === 'flush') audio.flush();
    else if (name === 'hit') audio.hit();
    else if (name === 'pot') audio.pot();
    else if (name === 'chair') audio.chair();
    else if (name === 'rumble') audio.rumble();
    else if (name === 'knife') audio.knife();
    else if (name === 'oven') audio.oven();
    else if (name === 'fireOn') audio.ignite();
    else if (name === 'stage') audio.stageClear();
    else if (name === 'win') audio.win();
  }

  function stepGame(dt, cmd) {
    const out = world.update(dt, cmd);
    for (const sound of out.sounds) playSound(sound);
    const bits = out.bits;
    if (bits & EV.HOP) audio.hop();
    if (bits & EV.GOBBLE) audio.gobble();
    if (bits & EV.SPOTTED) announce('The farmer spotted you!');
    if (bits & EV.FLUSH) announce('Flushed out of hiding!');
    if (bits & EV.GOLDEN) announce('Golden corn! Three hundred points.');
    if (bits & EV.HIT) announce(`Ouch! ${world.state.lives} hearts left.`);
    if (bits & EV.STAGE_CLEAR) {
      announce(`${world.state.stage.name} cleared. Next: ${world.state.stageIndex < 2 ? 'the farmhouse' : 'the kitchen'}.`);
    }
    if (bits & EV.CAUGHT) finishRun('caught');
    else if (bits & EV.ESCAPED) finishRun('escaped');
  }

  function handleGlobalKeys(clicked) {
    if (input.wasPressed('KeyM')) toggleMute();
    if (mode === 'title') {
      if (input.wasPressed('Space') || input.wasPressed('Enter') || clicked) startRun();
      return;
    }
    if (mode === 'play') {
      if (input.wasPressed('Escape')) {
        mode = 'paused';
        pending.hop = false;
        pending.hide = false;
        pending.gobble = null;
        audio.pause();
        announce('Paused. Press Escape to resume.');
      } else if (input.wasPressed('KeyR')) {
        startRun();
      }
      return;
    }
    if (mode === 'paused') {
      if (input.wasPressed('Escape')) {
        mode = 'play';
        acc = 0;
        audio.click();
        announce('Running again.');
      } else if (input.wasPressed('KeyR')) {
        startRun();
      }
      return;
    }
    if (input.wasPressed('KeyR') || input.wasPressed('Space') || input.wasPressed('Enter') || clicked) {
      startRun();
    }
  }

  function drawFrame(time) {
    if (mode === 'title') {
      drawTitle(ctx, time, best.value, muted);
      return;
    }
    if (mode === 'caught') {
      drawCaught(ctx, world.state, time, best.value);
      return;
    }
    if (mode === 'escaped') {
      drawEscaped(ctx, world.state, time, best.value);
      return;
    }
    drawGame(ctx, world.state, time);
    drawHud(ctx, world.state, time, muted);
    if (mode === 'paused') drawPause(ctx, world.state, muted);
  }

  function frame(now) {
    const delta = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    visual += delta;

    const clicks = input.takeClicks();
    const wasPlay = mode === 'play';
    handleGlobalKeys(clicks.length > 0);

    if (mode === 'play' && wasPlay) {
      if (input.wasPressed('Space')) pending.hop = true;
      if (input.wasPressed('KeyE')) pending.hide = true;
      if (clicks.length > 0 && !pending.gobble) {
        const click = clicks[0];
        if (click.x > ROOM.x - 40 && click.x < ROOM.x + ROOM.w + 40) pending.gobble = click;
      }
      const move = input.move();
      acc += delta;
      let steps = 0;
      while (acc >= STEP && steps < 5 && mode === 'play') {
        const cmd = {
          mx: move.x,
          my: move.y,
          sprint: input.sprinting(),
          hop: pending.hop,
          hide: pending.hide,
          gobble: pending.gobble,
        };
        pending.hop = false;
        pending.hide = false;
        pending.gobble = null;
        stepGame(STEP, cmd);
        acc -= STEP;
        steps += 1;
      }
    } else {
      acc = 0;
    }

    drawFrame(visual);
    input.endFrame();
    requestAnimationFrame(frame);
  }

  input.setFirstInput(() => audio.unlock());
  announce('The Unstuffed. Press Space to start.');
  requestAnimationFrame(frame);

  // The QA hook: real state, plus a handful of levers for the scripted playthrough.
  window.game = {
    world,
    input,
    get mode() {
      return mode;
    },
    get state() {
      return world.state;
    },
    start(seed) {
      startRun(seed);
    },
    restart() {
      startRun(lastRunSeed);
    },
    pause() {
      if (mode === 'play') mode = 'paused';
    },
    resume() {
      if (mode === 'paused') mode = 'play';
    },
    debug: {
      teleport(x, y) {
        const t = world.state.turkey;
        t.hidden = false;
        t.hideSpot = null;
        t.x = x;
        t.y = y;
        t.vx = 0;
        t.vy = 0;
      },
      setFarmer(x, y, facing) {
        const f = world.state.farmer;
        f.x = x;
        f.y = y;
        f.facing = facing;
      },
      chase() {
        const s = world.state;
        startChase(s.farmer, s.turkey.x, s.turkey.y);
      },
      setLives(n) {
        world.state.lives = n;
      },
      setScore(n) {
        world.state.score = n;
      },
      setStamina(n) {
        world.state.turkey.stamina = n;
      },
      toExit() {
        const s = world.state;
        s.turkey.hidden = false;
        s.turkey.hideSpot = null;
        s.turkey.x = s.stage.exitX;
        s.turkey.y = s.stage.exitY;
        s.turkey.vx = 0;
        s.turkey.vy = 0;
      },
      tick(seconds) {
        let elapsed = 0;
        const cmd = { mx: 0, my: 0, sprint: false, hop: false, hide: false, gobble: null };
        while (elapsed < seconds && mode === 'play') {
          stepGame(STEP, cmd);
          elapsed += STEP;
        }
      },
    },
  };
}
