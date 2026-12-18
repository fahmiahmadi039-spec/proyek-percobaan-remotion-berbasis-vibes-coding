import React from 'react';
import {Bg, Beam, C, Fog, Glow, KW, Layer, Motes, Person, Raka, Shell, W, H, ease, easeOut, lerp, loop, rnd, seg} from '../lib';

export const DUR9 = 20;
const NARR =
  'Namun grit bukan berarti semuanya harus ditanggung sendiri. Guru, teman, keluarga, mentor, kesempatan, dan lingkungan yang mendukung ikut membentuk perjalanan. Ketekunan bertumbuh lebih baik ketika seseorang memiliki ruang untuk belajar dan dukungan yang tepat.';

export const S09: React.FC = () => (
  <Shell
    dur={DUR9}
    narr={NARR}
    a={1.0}
    intro={{kind: 'window', cx: 200}}
    outro={{kind: 'diag'}}
    cam={[
      [0, -140, 0, 1.08],
      [8.2, 140, 0, 1.08],
      [9.0, 80, 0, 1.12],
      [9.6, 60, -190, 1.85],
      [13.2, 60, -190, 1.85],
      [14.4, 0, 0, 1.0],
      [19, 40, 0, 1.06],
    ]}
  >
    {(t) => {
      const point = ease(seg(t, 8.6, 9.6)) * (1 - ease(seg(t, 13, 14)));
      const hi = ease(seg(t, 10.4, 11.2)) * (1 - ease(seg(t, 13.4, 14)));
      return (
        <>
          <Layer d={0.25}>
            <Bg c1="#162540" c2="#070a14" />
            <div style={{position: 'absolute', left: 700, top: 240, width: 420, height: 520, borderRadius: 10, background: 'linear-gradient(180deg,#2c4670,#14233f)', opacity: 0.85}} />
            <Glow x={900} y={500} r={600} color="255,214,150" opacity={0.25} />
          </Layer>
          <Layer d={0.55}>
            <Beam x={900} y={300} angle={150} spread={28} len={1700} color="255,214,150" opacity={0.14} />
            {/* board with notes */}
            <div style={{position: 'absolute', left: 150, top: 400, width: 780, height: 460, borderRadius: 16, background: '#122238', border: '4px solid #2a3550'}}>
              {Array.from({length: 12}).map((_, i) => {
                const col = i % 4;
                const row = Math.floor(i / 4);
                const star = i === 5;
                return (
                  <div key={i} style={{position: 'absolute', left: 30 + col * 184, top: 30 + row * 140, width: 160, height: 112, borderRadius: 6, background: star ? C.amberHot : i % 3 ? '#e9e2d0' : C.tealLite, transform: `rotate(${(rnd(i) - 0.5) * 6}deg)`, opacity: 0.92}}>
                    {[0, 1, 2].map((k) => (
                      <div key={k} style={{position: 'absolute', left: 14, top: 18 + k * 24, width: star ? 110 : 60 + rnd(i * 3 + k) * 70, height: 8, borderRadius: 4, background: '#1d3150', opacity: 0.6}} />
                    ))}
                  </div>
                );
              })}
              <div style={{position: 'absolute', left: 30 + 1 * 184 - 14, top: 30 + 140 - 14, width: 188, height: 140, borderRadius: 18, border: `6px solid ${C.amber}`, opacity: hi, boxShadow: '0 0 40px rgba(244,185,90,0.6)'}} />
            </div>
            <Fog t={t} y={1050} opacity={0.08} />
          </Layer>
          <Layer d={1.0}>
            <div style={{position: 'absolute', left: -100, top: 1210, width: W + 200, height: 800, background: 'linear-gradient(180deg,#27324c,#0b101c)'}} />
            <div style={{position: 'absolute', left: -100, top: 1206, width: W + 200, height: 5, background: C.amberDim, opacity: 0.7}} />
            <Person x={180} y={1290} s={0.7} color="#1f3a44" nod={Math.sin(t * 1.7) * 3} />
            <Person x={880} y={1290} s={0.7} color="#2a2f44" hair="#2a1c10" nod={Math.sin(t * 1.4 + 1) * 3} />
            {/* mentor (glasses) with pointing arm */}
            <Person x={720} y={1290} s={0.78} color="#2a3550" glasses tall nod={Math.sin(t * 1.2) * 2} />
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
              <path d={`M690 1120 Q ${620 - point * 60} ${1000 - point * 80} ${560 - point * 120} ${860 - point * 20}`} stroke="#2a3550" strokeWidth={20} strokeLinecap="round" fill="none" opacity={point} />
              <circle cx={560 - point * 120} cy={860 - point * 20} r={17} fill={C.skinDark} opacity={point} />
            </svg>
            <Raka x={450} y={1400} s={0.8} look={0.4} brow={0.3} mouth={0.5} blinkT={t} rim={C.amber} light={0.6} />
          </Layer>
          <Layer d={1.3}>
            <Motes t={t} n={18} seed={91} color="255,220,170" />
          </Layer>
          <KW t={t} a={1.6} text={'KETEKUNAN JUGA\nMEMBUTUHKAN DUKUNGAN'} y={170} size={54} track={5} w={1000} b={8.2} />
        </>
      );
    }}
  </Shell>
);
