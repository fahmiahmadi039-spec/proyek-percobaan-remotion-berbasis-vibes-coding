import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ACTS, cuesOf} from '../script';
import {BigText, Camera, C, Layer, Particles, Person, Subs, W, ease, easeOut, loop, mix, rnd, useT} from '../lib';

const A = ACTS[4];
const cues = cuesOf(A);
const DUR = A.end - A.start;

type B = {x: number; w: number; h: number};
const mkCity = (seed: number, n: number, hMin: number, hMax: number): B[] => {
  const out: B[] = [];
  let x = -60;
  for (let i = 0; i < n; i++) {
    const w = 70 + rnd(seed + i) * 90;
    out.push({x, w, h: hMin + rnd(seed + i + 40) * (hMax - hMin)});
    x += w - 6;
    if (x > W + 60) break;
  }
  return out;
};
const FAR = mkCity(1, 20, 200, 520);
const MID = mkCity(60, 16, 260, 640);
const NEAR = mkCity(120, 12, 300, 760);

const Skyline: React.FC<{b: B[]; base: number; fill: string; win: string; t: number; pulse: number; seed: number; density: number}> = ({
  b,
  base,
  fill,
  win,
  t,
  pulse,
  seed,
  density,
}) => (
  <svg width={W} height={1920} style={{position: 'absolute', inset: 0}}>
    {b.map((bd, i) => (
      <g key={i}>
        <rect x={bd.x} y={base - bd.h} width={bd.w} height={bd.h} fill={fill} />
        {Array.from({length: Math.floor(bd.h / 34)}).map((_, r) =>
          Array.from({length: Math.floor(bd.w / 24)}).map((__, c) => {
            const id = seed + i * 100 + r * 10 + c;
            if (rnd(id) > density) return null;
            const flick = 0.55 + 0.45 * loop(t, 4 + rnd(id + 3) * 4, rnd(id + 7));
            return (
              <rect
                key={`${r}-${c}`}
                x={bd.x + 10 + c * 24}
                y={base - bd.h + 16 + r * 34}
                width={9}
                height={14}
                fill={win}
                opacity={Math.min(1, flick * (0.5 + pulse * 0.5))}
              />
            );
          }),
        )}
      </g>
    ))}
  </svg>
);

export const Act05: React.FC = () => {
  const t = useT();
  const c = cues;
  const emph = c[6]; // "menguji keyakinan sendiri"
  const pulse = ease(t, emph.start, emph.start + 1.2) * (1 - ease(t, emph.end + 0.4, emph.end + 2.2));
  const fade = 1 - ease(t, 4, 18, 0, 1, (x) => x); // kerumunan & informasi menghilang
  // kamera menjauh perlahan
  const cam = {x: 0, y: ease(t, 0, DUR, -60, 20), s: ease(t, 3, DUR, 1.3, 1.0, (x) => x)};
  const intro = ease(t, 0, 3.4, 6.5, 1, easeOut); // siluet besar mengecil menjadi karakter
  const endFade = ease(t, DUR - 1.4, DUR);

  return (
    <AbsoluteFill style={{background: C.sil}}>
      <Camera cam={cam}>
        <Layer d={0.2}>
          <AbsoluteFill style={{background: 'linear-gradient(180deg, #060914 0%, #0b1b38 52%, #3a2418 74%, #7a4a2a 80%)'}} />
        </Layer>
        <Layer d={0.35}>
          <Skyline b={FAR} base={1000} fill="#101a30" win="#ffc890" t={t} pulse={pulse} seed={3} density={0.22} />
        </Layer>
        <Layer d={0.6}>
          <Skyline b={MID} base={1080} fill="#0b1224" win="#ffb070" t={t} pulse={pulse} seed={9} density={0.3} />
        </Layer>
        <Layer d={0.85}>
          <Skyline b={NEAR} base={1180} fill="#070b17" win="#ffa050" t={t} pulse={pulse} seed={21} density={0.34} />
        </Layer>
        {/* kerumunan & informasi di sekitar karakter, memudar */}
        <Layer d={1.0} style={{opacity: fade}}>
          {[130, 250, 830, 950, 40, 1040].map((x, i) => (
            <Person key={i} x={x} y={1330 + (i % 2) * 20} h={300 + rnd(i) * 140} rim={i % 2 ? C.cool : C.warm} side={i % 2 ? 'l' : 'r'} glow={0.4} />
          ))}
          {Array.from({length: 10}).map((_, i) => {
            const col = i % 2 ? C.cool : C.warm;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: 60 + rnd(i * 2) * 900 + loop(t, 6, rnd(i)) * 16,
                  top: 420 + rnd(i * 2 + 1) * 700 + loop(t, 7, rnd(i + 3)) * 14,
                  width: 150,
                  height: 90,
                  borderRadius: 10,
                  border: `2px solid ${col}88`,
                  background: 'rgba(14,18,30,0.6)',
                }}
              />
            );
          })}
        </Layer>
        {/* tepi atap */}
        <Layer d={1.1}>
          <div style={{position: 'absolute', left: -50, right: -50, top: 1330, height: 400, background: '#04060c', borderTop: `3px solid ${C.warm}55`}} />
        </Layer>
        <Layer d={1.1}>
          <div style={{position: 'absolute', inset: 0, transform: `scale(${intro})`, transformOrigin: '540px 1000px'}}>
            <Person x={540} y={1330} h={620} rim={C.warm} side="both" glow={0.6 + pulse * 1.2} />
          </div>
        </Layer>
        <Layer d={1.5}>
          <Particles t={t} n={14} seed={61} color="rgba(255,200,150,0.45)" />
        </Layer>
      </Camera>
      <BigText t={t} start={c[7].start + 0.2} end={A.end - A.start - 1.0} y={330} size={76} lines={[{text: 'THINK BEYOND', color: C.text}, {text: 'YOUR BELIEFS.', color: C.warm}]} />
      <Subs cues={cues} t={t} />
      <AbsoluteFill style={{background: '#000', opacity: endFade}} />
    </AbsoluteFill>
  );
};
