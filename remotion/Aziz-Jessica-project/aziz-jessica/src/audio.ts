/**
 * Skor + sound design sintetis (Web Audio, OfflineAudioContext). Semua deterministik (noise berseed),
 * tidak ada sampel luar → bebas hak cipta. Dirender sekali ke AudioBuffer lalu diputar sinkron dengan Player.
 */
import {rng} from './lib/core';

export const SR = 22050;
export const DURATION = 240;

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export async function renderScore(onProgress?: (p: number) => void): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext({numberOfChannels: 2, length: SR * DURATION, sampleRate: SR});
  const R = rng(1212);

  /* bus */
  const sum = ctx.createGain();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -20;
  comp.ratio.value = 3;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.9, 0);
  master.gain.setValueAtTime(0.9, 231);
  master.gain.linearRampToValueAtTime(0.0001, 239.5);
  sum.connect(comp).connect(master).connect(ctx.destination);
  const dry = ctx.createGain();
  dry.connect(sum);
  const verbIn = ctx.createGain();
  const conv = ctx.createConvolver();
  {
    const len = Math.floor(SR * 2.6);
    const ir = ctx.createBuffer(2, len, SR);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (R() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    conv.buffer = ir;
  }
  const wet = ctx.createGain();
  wet.gain.value = 0.55;
  verbIn.connect(conv).connect(wet).connect(sum);

  const noiseBuf = ctx.createBuffer(1, SR * 3, SR);
  {
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1;
  }

  /* primitif */
  const noise = (t0: number, dur: number, o: {type?: BiquadFilterType; f0: number; f1?: number; q?: number; gain: number; a?: number; verb?: number; loop?: boolean}) => {
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    s.loop = true;
    s.loopStart = 0;
    const f = ctx.createBiquadFilter();
    f.type = o.type ?? 'bandpass';
    f.Q.value = o.q ?? 1;
    f.frequency.setValueAtTime(o.f0, t0);
    if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t0 + dur);
    const g = ctx.createGain();
    const a = o.a ?? dur * 0.4;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(o.gain, t0 + Math.max(0.005, a));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f).connect(g).connect(dry);
    if (o.verb) {
      const v = ctx.createGain();
      v.gain.value = o.verb;
      g.connect(v).connect(verbIn);
    }
    s.start(t0, R() * 2);
    s.stop(t0 + dur + 0.05);
  };

  const tone = (t0: number, f: number, dur: number, o: {type?: OscillatorType; gain?: number; a?: number; lp?: number; detune?: number; verb?: number; f1?: number}) => {
    const osc = ctx.createOscillator();
    osc.type = o.type ?? 'sine';
    osc.frequency.setValueAtTime(f, t0);
    if (o.f1) osc.frequency.exponentialRampToValueAtTime(o.f1, t0 + dur);
    osc.detune.value = o.detune ?? 0;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = o.lp ?? 5000;
    const g = ctx.createGain();
    const a = o.a ?? 0.01;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(o.gain ?? 0.1, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(lp).connect(g).connect(dry);
    if (o.verb) {
      const v = ctx.createGain();
      v.gain.value = o.verb;
      g.connect(v).connect(verbIn);
    }
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  };

  const piano = (t0: number, m: number, vel = 0.1, len = 3.4, verb = 0.6) => {
    const f = mtof(m);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(4200, t0);
    lp.frequency.exponentialRampToValueAtTime(650, t0 + len);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vel, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
    ([[1, 1, 'triangle'], [2, 0.34, 'sine'], [3, 0.12, 'sine']] as [number, number, OscillatorType][]).forEach(([mul, a, ty]) => {
      const o = ctx.createOscillator();
      o.type = ty;
      o.frequency.value = f * mul;
      const og = ctx.createGain();
      og.gain.value = a;
      o.connect(og).connect(lp);
      o.start(t0);
      o.stop(t0 + len + 0.1);
    });
    lp.connect(g);
    g.connect(dry);
    const v = ctx.createGain();
    v.gain.value = verb;
    g.connect(v).connect(verbIn);
  };

  const pad = (t0: number, notes: number[], dur: number, gain = 0.05, lp = 900, att = 2.2, rel = 2.6) => {
    notes.forEach((m, i) => {
      [-7, 7].forEach((det) => {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = mtof(m);
        o.detune.value = det + i * 1.3;
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = lp;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(gain / notes.length, t0 + att);
        g.gain.setValueAtTime(gain / notes.length, t0 + dur - rel * 0.2);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + rel);
        o.connect(f).connect(g);
        g.connect(dry);
        const v = ctx.createGain();
        v.gain.value = 0.5;
        g.connect(v).connect(verbIn);
        o.start(t0);
        o.stop(t0 + dur + rel + 0.1);
      });
    });
  };

  const drone = (t0: number, t1: number, m: number, gain = 0.05, lp = 150) => {
    [0, 6].forEach((det) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = mtof(m);
      o.detune.value = det;
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = lp;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.12;
      const lg = ctx.createGain();
      lg.gain.value = lp * 0.4;
      lfo.connect(lg).connect(f.frequency);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(gain, t0 + 2.5);
      g.gain.setValueAtTime(gain, t1 - 2.5);
      g.gain.linearRampToValueAtTime(0.0001, t1);
      o.connect(f).connect(g).connect(dry);
      o.start(t0);
      o.stop(t1 + 0.1);
      lfo.start(t0);
      lfo.stop(t1 + 0.1);
    });
  };

  const hit = (t0: number, gain = 0.5) => {
    tone(t0, 95, 0.9, {gain, f1: 28, a: 0.004, lp: 400, verb: 0.5});
    noise(t0, 0.7, {type: 'lowpass', f0: 1800, f1: 120, gain: gain * 0.5, a: 0.004, verb: 0.6});
  };
  const heart = (t0: number, g = 0.22) => {
    tone(t0, 62, 0.16, {gain: g, f1: 42, a: 0.004, lp: 220});
    tone(t0 + 0.2, 56, 0.18, {gain: g * 0.65, f1: 40, a: 0.004, lp: 220});
  };
  const whoosh = (t0: number, dur: number, f0: number, f1: number, gain = 0.1) => noise(t0, dur, {type: 'bandpass', f0, f1, q: 1.4, gain, a: dur * 0.55, verb: 0.4});
  const tick = (t0: number, g = 0.08) => {
    noise(t0, 0.03, {type: 'highpass', f0: 2500, gain: g, a: 0.002});
    tone(t0, 1300, 0.04, {gain: g * 0.4, a: 0.001, lp: 3000});
  };
  const chirp = (t0: number, f = 3200) => {
    for (let k = 0; k < 3; k++) tone(t0 + k * 0.11, f * (1 + k * 0.12), 0.09, {gain: 0.018, f1: f * 1.35, a: 0.01, lp: 7000, verb: 0.2});
  };
  const room = (t0: number, t1: number, gain: number, f = 380) => {
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    s.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = f;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 2);
    g.gain.setValueAtTime(gain, t1 - 2);
    g.gain.linearRampToValueAtTime(0.0001, t1);
    s.connect(lp).connect(g).connect(dry);
    s.start(t0);
    s.stop(t1 + 0.1);
  };
  const rain = (t0: number, t1: number, gain: number) => {
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    s.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1800;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 7000;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 2);
    g.gain.setValueAtTime(gain, t1 - 2);
    g.gain.linearRampToValueAtTime(0.0001, t1);
    s.connect(hp).connect(lp).connect(g).connect(dry);
    s.start(t0);
    s.stop(t1 + 0.1);
  };
  const crickets = (t0: number, t1: number) => {
    for (let t = t0; t < t1; t += 0.55 + R() * 0.25) for (let k = 0; k < 2; k++) tone(t + k * 0.06, 4300 + R() * 200, 0.035, {gain: 0.006, a: 0.004, lp: 6500});
  };
  const step = (t0: number, g = 0.05) => {
    tone(t0, 90, 0.1, {gain: g, f1: 55, a: 0.003, lp: 300});
    noise(t0, 0.06, {type: 'lowpass', f0: 1400, gain: g * 0.5, a: 0.003});
  };

  /* progresi A minor: Am F C G (MIDI) */
  const CH = [
    [57, 60, 64],
    [53, 57, 60],
    [48, 52, 55],
    [55, 59, 62],
  ];
  const arp = (t0: number, t1: number, bar: number, o: {vel?: number; pattern?: number[]; step?: number; oct?: number; start?: number}) => {
    const st = o.step ?? 0.75;
    const pat = o.pattern ?? [0, 2, 1, 2];
    let i = 0;
    for (let t = t0; t < t1; t += st, i++) {
      const bi = Math.floor((t - (o.start ?? t0)) / bar) % 4;
      const ch = CH[(bi + 4) % 4];
      piano(t, ch[pat[i % pat.length] % 3] + (o.oct ?? 12), (o.vel ?? 0.08) * (0.85 + R() * 0.3), 3.0);
    }
  };
  const bass = (t0: number, t1: number, bar: number, gain = 0.07) => {
    for (let t = t0, b = 0; t < t1; t += bar, b++) piano(t, CH[b % 4][0] - 12, gain, bar * 1.2, 0.5);
  };

  /* ───── S01 · The Hook (0–25) ───── */
  room(0.3, 25, 0.05);
  crickets(0.5, 25);
  hit(2.0, 0.6);
  drone(2.0, 25, 33, 0.055, 120);
  for (let t = 4; t < 25; t += 1.0) heart(t, t < 10 ? 0.24 : 0.14);
  [4, 6, 8, 10].forEach((t) => {
    whoosh(t - 0.15, 0.32, 3500, 500, 0.12);
    tone(t, 70, 0.2, {gain: 0.1, f1: 40, lp: 200});
  });
  arp(10, 25, 4, {vel: 0.07, step: 1.0, pattern: [0, 2, 1], start: 10});
  pad(10, [45, 52, 57], 14, 0.035, 700, 3, 3);
  pad(20, [41, 48, 53], 6, 0.04, 800, 1, 3);
  hit(20.6, 0.22);

  /* ───── S02 · Siapa sebenarnya Aziz (25–47) ───── */
  whoosh(24.2, 1.2, 300, 2400, 0.06);
  for (let i = 0; i < 5; i++) chirp(26 + i * 1.7 + R(), 2800 + R() * 900);
  room(25, 47, 0.035, 700);
  pad(25, [45, 52, 57, 60], 10, 0.05, 1100, 3, 3);
  pad(35, [41, 48, 53, 57], 10, 0.05, 1200, 2, 3);
  arp(25, 47, 4, {vel: 0.075, step: 1.5, pattern: [0, 1, 2, 1], start: 25});
  bass(25, 47, 4, 0.06);
  hit(40.2, 0.18);
  noise(41, 5.5, {type: 'lowpass', f0: 500, gain: 0.03, a: 2}); // lalu lintas kota

  /* ───── S03 · Pertemuan (47–68) ───── */
  whoosh(46.2, 1.0, 400, 5000, 0.12);
  pad(47, [48, 55, 60, 64], 11, 0.06, 1500, 2.5, 3);
  pad(58, [53, 57, 60, 65], 10, 0.06, 1600, 2.5, 3);
  arp(47, 68, 4, {vel: 0.085, step: 0.5, pattern: [0, 1, 2, 1, 2, 1], start: 47, oct: 12});
  bass(47, 68, 4, 0.07);
  room(47, 68, 0.04, 900);

  /* ───── S04 · Realitas (68–90) ───── */
  tone(67.5, 120, 1.5, {gain: 0.18, f1: 38, lp: 300, verb: 0.5});
  drone(68, 90, 33, 0.06, 130);
  for (let t = 69; t < 80; t += 1.0) tick(t, 0.07);
  for (let t = 70; t < 90; t += 2.4) piano(t, [57, 64, 60, 59][Math.floor((t - 70) / 2.4) % 4], 0.07, 3.2);
  room(68, 90, 0.04, 320);
  pad(76, [45, 52, 56], 14, 0.04, 700, 3, 3);
  tone(83.4, 1568, 0.25, {gain: 0.06, a: 0.004, verb: 0.3});
  tone(83.62, 2093, 0.35, {gain: 0.06, a: 0.004, verb: 0.3});

  /* ───── S05 · Keterikatan (90–110) ───── */
  whoosh(88.9, 1.6, 300, 3000, 0.08);
  pad(90, [48, 55, 59, 64], 10, 0.06, 1500, 3, 3);
  pad(100, [45, 52, 57, 60], 10, 0.06, 1400, 3, 3);
  arp(90, 110, 4, {vel: 0.085, step: 1.0, pattern: [0, 1, 2, 1], start: 90, oct: 12});
  bass(90, 110, 4, 0.065);
  for (let t = 90.5; t < 110; t += 4) tone(t, 1760 + R() * 200, 1.2, {gain: 0.01, a: 0.3, verb: 0.8});

  /* ───── S06 · Disonansi kognitif (110–133) ───── */
  noise(109.5, 1.4, {type: 'lowpass', f0: 2600, f1: 90, gain: 0.3, a: 0.01, verb: 0.5});
  hit(110.1, 0.45);
  drone(110, 133, 33, 0.06, 140);
  drone(110, 133, 39, 0.035, 150); // tritone
  for (let t = 111; t < 133; t += 60 / 68) heart(t, 0.16);
  for (let t = 112; t < 133; t += 1.5) piano(t, 76, 0.04, 2.5, 0.8);
  pad(116, [45, 46, 52, 64], 10, 0.04, 800, 3, 2);
  pad(126, [45, 51, 57, 63], 8, 0.04, 800, 2, 2);
  [118.2, 123.5, 128.6].forEach((t) => noise(t, 0.5, {type: 'bandpass', f0: 2000, f1: 400, gain: 0.08, a: 0.01}));

  /* ───── S07 · Sunk cost (133–154) ───── */
  hit(133.0, 0.3);
  for (let t = 134.2; t < 141; t += 0.46) noise(t, 0.09, {type: 'highpass', f0: 2200, gain: 0.05, a: 0.01}); // halaman kalender
  for (let t = 141; t < 148; t += 0.9) noise(t, 0.09, {type: 'highpass', f0: 2200, gain: 0.04, a: 0.01});
  for (let t = 134; t < 154; t += 0.7) tick(t, 0.04 + 0.03 * Math.min(1, (154 - t) / 20));
  drone(133, 154, 33, 0.04, 110);
  pad(133, [45, 52, 57], 20, 0.04, 800, 3, 3);
  arp(136, 154, 4, {vel: 0.06, step: 1.4, pattern: [0, 2, 1], start: 136});
  hit(145.4, 0.15);

  /* ───── S08 · Masa depan (154–174) ───── */
  whoosh(153.4, 0.9, 700, 3500, 0.14);
  rain(154, 174, 0.025);
  room(154, 174, 0.03, 500);
  for (let t = 155; t < 174; t += 1.0) tick(t, 0.045);
  for (let t = 158; t < 174; t += 3.2) piano(t, [57, 60, 64, 62, 59][Math.floor((t - 158) / 3.2) % 5], 0.065, 3.4);
  pad(160, [45, 52, 57, 60], 14, 0.035, 700, 3, 3);

  /* ───── S09 · Dialog (174–194) — nyaris hening ───── */
  room(174, 194, 0.02, 300);
  rain(174, 186, 0.012);
  for (let t = 176; t < 194; t += 3.0) tick(t, 0.03);

  /* ───── S10 · Perjalanan (194–212) ───── */
  tone(193.4, 110, 1.4, {gain: 0.14, f1: 40, lp: 280, verb: 0.5});
  room(194, 212, 0.035, 900);
  for (let t = 194.6, i = 0; t < 207; t += 0.58, i++) step(t, i % 2 ? 0.035 : 0.045);
  pad(196, [41, 48, 52, 57], 14, 0.05, 1200, 3, 3);
  arp(196, 212, 4, {vel: 0.07, step: 1.0, pattern: [0, 1, 2], start: 196, oct: 12});
  bass(196, 212, 4, 0.06);

  /* ───── S11 · Refleksi (212–233) ───── */
  whoosh(211.2, 1.4, 300, 3200, 0.1);
  pad(212, [53, 57, 60, 64], 10, 0.075, 1800, 3, 3);
  pad(222, [48, 55, 59, 64], 10, 0.085, 2000, 3, 3);
  arp(212, 232, 4, {vel: 0.095, step: 0.75, pattern: [0, 1, 2, 1, 2, 1], start: 212, oct: 12});
  bass(212, 232, 4, 0.075);
  for (let t = 214; t < 232; t += 5) tone(t, 1318, 2.0, {gain: 0.01, a: 0.5, verb: 0.9});
  tone(228, 880, 4, {gain: 0.02, a: 1.2, verb: 0.9});
  piano(229, 69, 0.09, 6);
  piano(229, 76, 0.07, 6);

  /* ───── S12 · Referensi (233–240) ───── */
  hit(232.6, 0.14);
  pad(233, [45, 52], 4, 0.03, 800, 1.5, 2);

  onProgress?.(0.2);
  const out = await ctx.startRendering();
  onProgress?.(1);
  return out;
}
