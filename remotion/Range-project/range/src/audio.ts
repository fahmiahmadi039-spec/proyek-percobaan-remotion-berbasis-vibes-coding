/**
 * Skor + sound design sintetis (Web Audio, OfflineAudioContext). Semua deterministik (noise berseed),
 * tidak ada sampel luar → bebas hak cipta. Dirender sekali ke AudioBuffer lalu diputar sinkron dengan Player.
 */
import {rng} from './lib/core';

export const SR = 22050;
export const DURATION = 190;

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
  master.gain.setValueAtTime(0.9, 181);
  master.gain.linearRampToValueAtTime(0.0001, 189.5);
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

  /* ───── S01 · Paradoks spesialisasi (0–25): lorong, langkah kecil, satu jalur ───── */
  room(0.3, 25, 0.045, 420);
  hit(0.6, 0.5);
  drone(0.6, 25, 33, 0.05, 120);
  for (let t = 4.5, i = 0; t < 20; t += 0.62, i++) step(t, i % 2 ? 0.03 : 0.04);
  pad(3, [45, 52, 57], 12, 0.04, 800, 3, 3);
  pad(14, [41, 48, 53, 57], 11, 0.045, 900, 3, 3);
  arp(8, 25, 4, {vel: 0.06, step: 1.0, pattern: [0, 2, 1], start: 8});
  whoosh(10.6, 1.0, 300, 3000, 0.07);
  hit(19.3, 0.2);

  /* ───── S02 · Dua jalur (25–48) ───── */
  whoosh(24.3, 0.9, 400, 5000, 0.12);
  pad(25, [45, 52, 57, 60], 11, 0.055, 1200, 2.5, 3);
  pad(36, [48, 55, 60, 64], 11, 0.055, 1400, 2.5, 3);
  arp(25, 48, 4, {vel: 0.075, step: 0.75, pattern: [0, 1, 2, 1], start: 25, oct: 12});
  bass(25, 48, 4, 0.06);
  chirp(30, 3000);
  hit(41.7, 0.18);

  /* ───── S03 · Mengapa keluasan penting (48–74) ───── */
  whoosh(47.2, 1.2, 400, 5200, 0.12);
  pad(48, [48, 55, 59, 64], 13, 0.06, 1500, 3, 3);
  pad(61, [53, 57, 60, 65], 13, 0.06, 1600, 3, 3);
  arp(48, 74, 4, {vel: 0.085, step: 0.5, pattern: [0, 1, 2, 1, 2, 1], start: 48, oct: 12});
  bass(48, 74, 4, 0.07);
  for (let t = 59; t < 66; t += 1.6) tone(t, 1318, 1.6, {gain: 0.012, a: 0.4, verb: 0.9});
  tone(68.6, 1568, 0.6, {gain: 0.05, a: 0.01, verb: 0.6});
  tone(68.8, 2093, 1.4, {gain: 0.05, a: 0.01, verb: 0.7});

  /* ───── S04 · Lingkungan ramah (74–98): ritme stabil, papan catur ───── */
  tone(73.6, 120, 1.2, {gain: 0.14, f1: 40, lp: 300, verb: 0.5});
  drone(74, 98, 33, 0.045, 130);
  for (let t = 75; t < 98; t += 1.0) tick(t, 0.05);
  for (let t = 75.5; t < 98; t += 3.0) piano(t, [57, 64, 60, 62][Math.floor((t - 75.5) / 3) % 4], 0.07, 3.0);
  pad(80, [45, 52, 57], 14, 0.045, 900, 3, 3);
  for (let t = 82; t < 96; t += 4.4) { tone(t, 880, 0.3, {gain: 0.03, a: 0.005, verb: 0.5}); tone(t + 0.18, 1175, 0.4, {gain: 0.03, a: 0.005, verb: 0.5}); }
  arp(88, 98, 4, {vel: 0.075, step: 0.75, pattern: [0, 1, 2, 1], start: 88, oct: 12});

  /* ───── S05 · Lingkungan jahat (98–125): tidak stabil ───── */
  noise(97.4, 1.1, {type: 'lowpass', f0: 3000, f1: 90, gain: 0.25, a: 0.01, verb: 0.5});
  hit(98.1, 0.4);
  drone(98, 125, 33, 0.06, 140);
  drone(98, 125, 39, 0.035, 150);
  for (let t = 99; t < 120; t += 60 / 66) heart(t, 0.15);
  for (let t = 100; t < 120; t += 1.7) piano(t, 76 + (Math.floor(t) % 3), 0.04, 2.5, 0.8);
  [105.5, 108.7, 115.0, 116.0].forEach((t) => noise(t, 0.4, {type: 'bandpass', f0: 2200, f1: 400, gain: 0.08, a: 0.01}));
  pad(104, [45, 46, 52, 64], 10, 0.04, 800, 3, 2);
  tone(121.2, 987, 0.9, {gain: 0.04, a: 0.01, verb: 0.9});
  pad(120, [45, 52, 57, 64], 9, 0.06, 1400, 3, 3);
  arp(121, 125, 4, {vel: 0.07, step: 0.75, pattern: [0, 1, 2], start: 121, oct: 12});

  /* ───── S06 · Transfer (125–150) ───── */
  whoosh(124.4, 1.0, 300, 3500, 0.12);
  room(125, 150, 0.03, 500);
  pad(125, [48, 55, 60, 64], 12, 0.05, 1300, 3, 3);
  pad(137, [53, 57, 60, 65], 13, 0.06, 1500, 3, 3);
  for (let t = 128; t < 134.6; t += 1.32) { tone(t, 220, 0.18, {type: 'square', gain: 0.03, f1: 150, lp: 700, a: 0.005}); }
  arp(135, 150, 4, {vel: 0.08, step: 0.5, pattern: [0, 1, 2, 1, 2, 1], start: 135, oct: 12});
  bass(135, 150, 4, 0.07);
  noise(142.4, 2.2, {type: 'bandpass', f0: 600, f1: 6000, q: 0.8, gain: 0.16, a: 1.8, verb: 0.7});
  hit(143.6, 0.3);
  piano(143.6, 76, 0.1, 6);
  piano(143.7, 83, 0.08, 6);

  /* ───── S07 · Kontra-argumen (150–165) ───── */
  hit(150.0, 0.22);
  drone(150, 165, 33, 0.04, 110);
  pad(150, [45, 52, 57], 14, 0.045, 800, 2.5, 3);
  for (let t = 151; t < 160; t += 1.1) tick(t, 0.03);
  arp(152, 165, 4, {vel: 0.06, step: 1.2, pattern: [0, 2, 1], start: 152});
  piano(159.2, 57, 0.08, 5);
  piano(159.2, 64, 0.06, 5);

  /* ───── S08 · Refleksi akhir (165–184) ───── */
  whoosh(164.2, 1.5, 300, 3200, 0.1);
  pad(165, [53, 57, 60, 64], 10, 0.075, 1800, 3, 3);
  pad(175, [48, 55, 59, 64], 10, 0.085, 2000, 3, 3);
  arp(165, 183, 4, {vel: 0.09, step: 0.75, pattern: [0, 1, 2, 1, 2, 1], start: 165, oct: 12});
  bass(165, 183, 4, 0.075);
  for (let t = 167; t < 182; t += 4.5) tone(t, 1318, 2.0, {gain: 0.01, a: 0.5, verb: 0.9});
  piano(179.5, 69, 0.09, 6);
  piano(179.5, 76, 0.07, 6);

  /* ───── S09 · Referensi (184–190) ───── */
  hit(183.8, 0.12);
  pad(184, [45, 52], 4, 0.03, 800, 1.5, 2);

  onProgress?.(0.2);
  const out = await ctx.startRendering();
  onProgress?.(1);
  return out;
}
