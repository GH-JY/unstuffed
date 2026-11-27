// Every sound in The Unstuffed is synthesised here with WebAudio: no files, no network. The context
// is created on the first input (browsers demand a gesture) and every sound is safe to call muted.
export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      ctx = new AudioCtor();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone({ freq, to, dur = 0.15, type = 'sine', gain = 0.2, delay = 0, attack = 0.005, release = 0.06 }) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (to !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + release);
    osc.connect(env);
    env.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + release + 0.05);
  }

  function noise({ dur = 0.2, gain = 0.2, filter = 1200, to, type = 'lowpass', delay = 0, q = 0.8 }) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + delay;
    const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const biquad = ctx.createBiquadFilter();
    biquad.type = type;
    biquad.frequency.setValueAtTime(filter, t0);
    if (to !== undefined) biquad.frequency.exponentialRampToValueAtTime(Math.max(40, to), t0 + dur);
    biquad.Q.value = q;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(biquad);
    biquad.connect(env);
    env.connect(master);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  const api = {
    unlock() {
      ensure();
    },
    setMuted(value) {
      muted = value;
      if (master) master.gain.value = muted ? 0 : 0.5;
    },
    isMuted() {
      return muted;
    },
    pickup(golden = false) {
      if (golden) {
        tone({ freq: 660, dur: 0.08, type: 'triangle', gain: 0.16 });
        tone({ freq: 990, dur: 0.08, type: 'triangle', gain: 0.16, delay: 0.07 });
        tone({ freq: 1320, dur: 0.16, type: 'triangle', gain: 0.17, delay: 0.14 });
      } else {
        tone({ freq: 740, dur: 0.07, type: 'triangle', gain: 0.14 });
        tone({ freq: 1110, dur: 0.11, type: 'triangle', gain: 0.13, delay: 0.06 });
      }
    },
    gobble() {
      tone({ freq: 300, to: 180, dur: 0.1, type: 'sawtooth', gain: 0.16 });
      tone({ freq: 260, to: 150, dur: 0.12, type: 'square', gain: 0.08, delay: 0.12 });
      noise({ dur: 0.16, gain: 0.05, filter: 900, to: 300 });
    },
    hop() {
      noise({ dur: 0.12, gain: 0.09, filter: 1800, to: 500, type: 'bandpass', q: 1.2 });
    },
    spotted() {
      tone({ freq: 520, dur: 0.09, type: 'square', gain: 0.13 });
      tone({ freq: 760, dur: 0.12, type: 'square', gain: 0.14, delay: 0.09 });
      tone({ freq: 1040, dur: 0.2, type: 'square', gain: 0.1, delay: 0.2 });
    },
    hit() {
      noise({ dur: 0.28, gain: 0.28, filter: 900, to: 120 });
      tone({ freq: 180, to: 55, dur: 0.3, type: 'sine', gain: 0.24 });
      tone({ freq: 90, to: 40, dur: 0.36, type: 'triangle', gain: 0.16, delay: 0.04 });
    },
    flush() {
      tone({ freq: 420, to: 900, dur: 0.16, type: 'sawtooth', gain: 0.14 });
      tone({ freq: 900, to: 300, dur: 0.2, type: 'square', gain: 0.09, delay: 0.14 });
    },
    oven() {
      noise({ dur: 0.85, gain: 0.16, filter: 240, to: 900, type: 'lowpass', q: 0.6 });
      noise({ dur: 0.5, gain: 0.1, filter: 2600, to: 900, type: 'bandpass', delay: 0.2, q: 0.5 });
    },
    ignite() {
      noise({ dur: 0.38, gain: 0.12, filter: 500, to: 2600, type: 'bandpass', q: 0.9 });
      tone({ freq: 140, to: 70, dur: 0.26, type: 'sawtooth', gain: 0.07 });
    },
    knife() {
      noise({ dur: 0.22, gain: 0.08, filter: 2400, to: 5200, type: 'highpass' });
    },
    rumble() {
      noise({ dur: 0.5, gain: 0.09, filter: 140, to: 80, type: 'lowpass' });
    },
    pot() {
      noise({ dur: 0.3, gain: 0.2, filter: 2200, to: 400, type: 'bandpass', q: 0.9 });
      tone({ freq: 320, to: 120, dur: 0.16, type: 'triangle', gain: 0.12 });
    },
    chair() {
      noise({ dur: 0.24, gain: 0.07, filter: 1600, to: 700, type: 'bandpass', q: 1.4 });
    },
    stageClear() {
      tone({ freq: 523, dur: 0.12, type: 'triangle', gain: 0.15 });
      tone({ freq: 659, dur: 0.12, type: 'triangle', gain: 0.15, delay: 0.11 });
      tone({ freq: 784, dur: 0.24, type: 'triangle', gain: 0.16, delay: 0.22 });
    },
    win() {
      const notes = [523, 659, 784, 1047, 1319];
      notes.forEach((freq, i) => tone({ freq, dur: 0.16, type: 'triangle', gain: 0.16, delay: i * 0.12 }));
      tone({ freq: 1568, dur: 0.5, type: 'sine', gain: 0.13, delay: 0.62 });
      noise({ dur: 0.4, gain: 0.05, filter: 3000, delay: 0.62, type: 'highpass' });
    },
    lose() {
      tone({ freq: 330, to: 300, dur: 0.2, type: 'sawtooth', gain: 0.12 });
      tone({ freq: 280, to: 240, dur: 0.22, type: 'sawtooth', gain: 0.12, delay: 0.2 });
      tone({ freq: 220, to: 110, dur: 0.5, type: 'sawtooth', gain: 0.13, delay: 0.42 });
    },
    click() {
      tone({ freq: 520, dur: 0.05, type: 'square', gain: 0.08 });
    },
    pause() {
      tone({ freq: 392, dur: 0.08, type: 'triangle', gain: 0.1 });
      tone({ freq: 294, dur: 0.1, type: 'triangle', gain: 0.1, delay: 0.07 });
    },
  };
  return api;
}
