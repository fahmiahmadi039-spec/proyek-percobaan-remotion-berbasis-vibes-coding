import React from 'react';
import {AbsoluteFill, Easing} from 'remotion';
import {ACTS, cuesOf} from '../script';
import {Backdrop, BigText, Camera, C, Layer, LightWipe, Particles, Subs, W, ease, easeOut, loop, mix, rnd, useT} from '../lib';

const A = ACTS[1];
const cues = cuesOf(A);
const DUR = A.end - A.start;
const N = 230;

const SPLIT_AT = cues[3].start; // "Dari sana, muncul batas antara kita dan mereka"
const SPLIT_LEN = 2.4;

type Dot = {x0: number; y0: number; x1: number; y1: number; g: 0 | 1; delay: number};
const DOTS: Dot[] = Array.from({length: N}).map((_, i) => {
  const g: 0 | 1 = rnd(i * 3 + 2) < 0.5 ? 0 : 1;
  return {
    x0: 90 + rnd(i * 3) * 900,
    y0: 360 + rnd(i * 3 + 1) * 880,
    x1: g === 0 ? 110 + rnd(i * 5 + 4) * 320 : 650 + rnd(i * 5 + 4) * 320,
    y1: 470 + rnd(i * 5 + 6) * 720,
    g,
    delay: rnd(i * 7 + 1) * 1.3,
  };
});

const pos = (d: Dot, i: number, t: number) => {
  const k = ease(t, SPLIT_AT + d.delay, SPLIT_AT + d.delay + SPLIT_LEN, 0, 1, Easing.inOut(Easing.cubic));
  const wob = loop(t, 5, rnd(i)) * 5;
  return {
    x: mix(d.x0, d.x1, k) + wob,
    y: mix(d.y0, d.y1, k) + loop(t, 6, rnd(i + 3)) * 5,
    k,
  };
};

export const Act02: React.FC = () => {
  const t = useT();
  const wipeIn = 1 - ease(t, 0, 1.5);
  const cam = {x: 0, y: 0, s: ease(t, 0, DUR, 1.0, 1.08, (x) => x)};
  const diagram = ease(t, cues[2].start + 0.6, cues[2].start + 2.2);
  const clash = ease(t, cues[5].start, cues[5].start + 1.2);
  const rot = ease(t, 0, DUR, 0, 2.2, (x) => x);
  // match cut ke Act 03: satu titik (kamu) membesar menjadi wajah
  const hero = ease(t, DUR - 1.8, DUR - 0.05, 0, 1, Easing.inOut(Easing.cubic));
  const heroMove = ease(t, cues[3].start, cues[3].start + 2.5);
  const heroX = mix(300, 540, heroMove);
  const heroY = mix(1000, 778, heroMove);
  const heroRx = mix(9, 231, hero);
  const heroRy = mix(9, 308, hero);

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Camera cam={cam}>
        <Layer d={0.3}>
          <Backdrop top={C.bg1} bottom={C.bg0} t={t} />
        </Layer>
        <Layer d={0.8} style={{transform: `rotate(${rot}deg)`}}>
          {/* tampak atas: kerumunan */}
          <svg width={W} height={1920} style={{position: 'absolute', inset: 0}}>
            {DOTS.map((d, i) => {
              const p = pos(d, i, t);
              const col = d.g === 0 ? C.warm : C.cool;
              const neutral = 'rgba(244,241,234,0.7)';
              const c = p.k > 0.02 ? col : neutral;
              const moving = p.k > 0.02 && p.k < 0.98;
              const tail = moving ? pos(d, i, t - 0.12) : null;
              return (
                <g key={i}>
                  {tail && <line x1={tail.x} y1={tail.y} x2={p.x} y2={p.y} stroke={col} strokeWidth={3} strokeLinecap="round" opacity={0.45} />}
                  <ellipse cx={p.x} cy={p.y + 5} rx={13} ry={7} fill="rgba(0,0,0,0.5)" />
                  <circle cx={p.x} cy={p.y} r={8.5} fill={c} opacity={0.5 + 0.5 * ease(p.k, 0, 0.3)} />
                </g>
              );
            })}
          </svg>
        </Layer>
        <Layer d={1.0}>
          {/* diagram identitas kelompok */}
          <svg width={W} height={1920} style={{position: 'absolute', inset: 0, opacity: diagram}}>
            <ellipse cx={275} cy={830} rx={270 * diagram} ry={470 * diagram} fill="rgba(255,138,61,0.06)" stroke={C.warm} strokeWidth={3} />
            <ellipse cx={805} cy={830} rx={270 * diagram} ry={470 * diagram} fill="rgba(74,168,255,0.06)" stroke={C.cool} strokeWidth={3} />
            <ellipse cx={275} cy={830} rx={110 * diagram} ry={190 * diagram} fill="none" stroke={C.warm} strokeWidth={2} strokeDasharray="6 10" opacity={0.7} />
            <ellipse cx={805} cy={830} rx={110 * diagram} ry={190 * diagram} fill="none" stroke={C.cool} strokeWidth={2} strokeDasharray="6 10" opacity={0.7} />
            <line x1={540} y1={330} x2={540} y2={1330} stroke={C.text} strokeWidth={2} strokeDasharray="4 12" opacity={0.6 + 0.3 * clash} />
            <text x={275} y={340} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={44} letterSpacing={10} fill={C.warm}>KITA</text>
            <text x={805} y={340} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={44} letterSpacing={10} fill={C.cool}>MEREKA</text>
            <text x={275} y={1330} textAnchor="middle" fontFamily="Montserrat" fontWeight={600} fontSize={26} letterSpacing={6} fill="rgba(244,241,234,0.65)">BAGIAN DARI DIRI</text>
            <text x={805} y={1330} textAnchor="middle" fontFamily="Montserrat" fontWeight={600} fontSize={26} letterSpacing={6} fill="rgba(244,241,234,0.65)">DI LUAR DIRI</text>
          </svg>
          {/* percikan di perbatasan saat perbedaan menjadi pertentangan identitas */}
          {clash > 0 &&
            Array.from({length: 18}).map((_, i) => {
              const y = 480 + rnd(i * 2) * 700;
              const a = 0.3 + 0.7 * Math.abs(loop(t, 0.6 + rnd(i) * 0.5, rnd(i + 4)));
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: 540 - 2 + (rnd(i + 8) - 0.5) * 36 * clash,
                    top: y,
                    width: 4,
                    height: 24 + rnd(i + 2) * 50,
                    background: C.red,
                    opacity: a * clash * 0.8,
                    boxShadow: `0 0 16px ${C.red}`,
                  }}
                />
              );
            })}
        </Layer>
        <Layer d={1.4}>
          <Particles t={t} n={20} seed={77} color="rgba(143,227,255,0.45)" />
        </Layer>
      </Camera>
      {/* titik "kamu": netral, berdiri di antara dua kelompok, lalu menjadi wajah (match cut) */}
      <div
        style={{
          position: 'absolute',
          left: heroX - heroRx,
          top: heroY - heroRy,
          width: heroRx * 2,
          height: heroRy * 2,
          borderRadius: '50%',
          background: hero < 0.02 ? C.text : `radial-gradient(closest-side, #3a291f, #2a1d17)`,
          boxShadow: hero < 0.02 ? `0 0 18px ${C.text}` : 'none',
          opacity: ease(t, cues[3].start - 0.2, cues[3].start + 0.8),
        }}
      />
      <BigText t={t} start={cues[3].start + 0.2} end={cues[4].start + 1.5} y={140} size={92} lines={[{text: 'US VS THEM.', color: C.text}]} />
      <Subs cues={cues} t={t} />
      <LightWipe p={wipeIn} y={900} />
    </AbsoluteFill>
  );
};
