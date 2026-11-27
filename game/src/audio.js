// Turkey Run v2 — all sound is synthesized WebAudio. No audio files, no network.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo, delay = 0) {
    if (muted) return;
    const c = ac();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(vol || 0.16, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol, freq, delay = 0) {
    if (muted) return;
    const c = ac();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = freq || 900;
    const g = c.createGain();
    g.gain.setValueAtTime(vol || 0.2, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(f).connect(g).connect(c.destination);
    src.start(t0);
  }

  return {
    get muted() { return muted; },
    toggleMute() { muted = !muted; return muted; },
    unlock() { ac(); },
    click() { tone(660, 0.07, 'square', 0.08); },
    jump() { tone(280, 0.22, 'sine', 0.18, 720); },
    jump2() { tone(380, 0.2, 'sine', 0.16, 940); },
    dash() { noise(0.28, 0.22, 2400); tone(180, 0.25, 'sawtooth', 0.07, 90); },
    pickup(combo) {
      const base = 620 + Math.min(combo, 4) * 90;
      tone(base, 0.09, 'sine', 0.15);
      tone(base * 1.5, 0.14, 'sine', 0.13, undefined, 0.07);
    },
    power() { tone(392, 0.1, 'triangle', 0.16); tone(523, 0.1, 'triangle', 0.16, undefined, 0.09); tone(784, 0.22, 'triangle', 0.16, undefined, 0.18); },
    hit() { tone(140, 0.3, 'sawtooth', 0.22, 55); noise(0.25, 0.25, 500); },
    smash() { noise(0.2, 0.28, 1400); tone(220, 0.16, 'square', 0.12, 70); },
    nearMiss() { tone(980, 0.08, 'sine', 0.1, 1240); },
    chili() { noise(0.5, 0.14, 3200); tone(220, 0.4, 'sawtooth', 0.08, 440); },
    fork() { tone(523, 0.12, 'triangle', 0.14); tone(659, 0.16, 'triangle', 0.14, undefined, 0.1); },
    count(final) {
      if (final) { tone(880, 0.35, 'square', 0.14); tone(1320, 0.3, 'sine', 0.1, undefined, 0.02); }
      else tone(440, 0.16, 'square', 0.12);
    },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.16, undefined, i * 0.13));
      tone(1319, 0.5, 'triangle', 0.14, undefined, 0.55);
    },
    lose() {
      [392, 370, 349, 311].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.1, undefined, i * 0.16));
    },
  };
}
