import React from 'react';
import {Bg, Beam, C, Fog, Glow, KW, Layer, Motes, Raka, Shell, W, H, ease, easeOut, lerp, loop, rnd, seg} from '../lib';

export const DUR12 = 12;
const NARR =
  'Jadi, jangan hanya bertanya seberapa berbakat dirimu. Tanyakan: apa yang cukup berarti untuk terus kamu perjuangkan? Suka video ini, ikuti untuk pembahasan berikutnya, dan tulis satu tujuanmu di komentar.';

const HZ = 860;

export const S12: React.FC = () => (
  <Shell
    dur={DUR12}
    narr={NARR}
    a={0.8}
    b={9.8}
    intro={{kind: 'rise'}}
    outro={{kind: 'fade', len: 1.3}}
    cam={[
      [0, 0, 70, 1.0],
      [12, 0, -50, 1.06],
    ]}
  >
    {(t) => {
      const sun = easeOut(seg(t, 0, 9));
      const sunY = lerp(HZ + 90, HZ - 120, sun);
      const walk = seg(t, 0, 12);
      const wy = lerp(1230, 1030, walk);
      const ws = lerp(0.46, 0.27, walk);
      const bob = Math.abs(Math.sin(t * 5)) * -6 * (ws / 0.3);
      return (
        <>
          <Layer d={0.2}>
            <div style={{position: 'absolute', inset: -300, background: `linear-gradient(180deg,#0a1224 0%, #1d2f55 ${22 + sun * 8}%, #7a5a58 40%, #f4b95a 46%, #1a1a24 47%, #0b1020 100%)`}} />
            {Array.from({length: 30}).map((_, i) => (
              <div key={i} style={{position: 'absolute', left: rnd(i) * W, top: 130 + rnd(i + 4) * 480, width: 3, height: 3, borderRadius: '50%', background: C.cream, opacity: (0.2 + 0.5 * (0.5 + 0.5 * loop(t, 4 + rnd(i) * 2, i))) * (1 - sun * 0.8)}} />
            ))}
            <Glow x={540} y={sunY} r={900} color="255,190,110" opacity={0.5 + sun * 0.2} />
            <div style={{position: 'absolute', left: 540 - 90, top: sunY - 90, width: 180, height: 180, borderRadius: '50%', background: 'radial-gradient(circle,#fff4dc 0%, #ffd58a 60%, #f4b95a 100%)'}} />
          </Layer>
          <Layer d={0.45}>
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
              <path d={`M-100 ${HZ + 4} L 90 ${HZ - 70} L 240 ${HZ - 20} L 420 ${HZ - 96} L 600 ${HZ - 18} L 800 ${HZ - 76} L 1180 ${HZ + 4} Z`} fill="#141a2c" />
            </svg>
            <Beam x={540} y={sunY} angle={90} spread={60} len={1100} color="255,200,130" opacity={0.2} />
            <Fog t={t} y={HZ + 60} opacity={0.14} color="255,190,140" />
          </Layer>
          <Layer d={0.9}>
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
              <defs>
                <linearGradient id="pg12" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#9a6a42" />
                  <stop offset="1" stopColor="#3a2c2c" />
                </linearGradient>
              </defs>
              <rect x={-200} y={HZ} width={W + 400} height={H} fill="#0d111e" />
              <polygon points={`${540 - 10},${HZ} ${540 + 10},${HZ} ${540 + 560},${H} ${540 - 560},${H}`} fill="url(#pg12)" />
              <polygon points={`${540 - 10},${HZ} ${540 + 10},${HZ} ${540 + 560},${H} ${540 - 560},${H}`} fill="none" stroke={C.amber} strokeOpacity="0.4" strokeWidth="3" />
            </svg>
            <Raka x={540} y={wy} s={ws} view="back" rim={C.amberHot} bob={bob} />
          </Layer>
          <Layer d={1.2}>
            <Motes t={t} n={22} seed={121} color="255,220,160" />
          </Layer>
          <KW t={t} a={4.2} text={'APA YANG AKAN KAMU\nPERJUANGKAN?'} y={250} size={70} b={30} />
          {/* CTA */}
          <div style={{position: 'absolute', left: 0, top: 1190, width: W, display: 'flex', justifyContent: 'center', gap: 16, opacity: ease(seg(t, 8.0, 8.8))}}>
            {['LIKE', 'FOLLOW', 'KOMENTAR'].map((x, i) => (
              <div key={i} style={{padding: '16px 30px', borderRadius: 40, background: i === 2 ? C.amber : 'rgba(244,241,234,0.14)', border: `3px solid ${C.amber}`, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 30, letterSpacing: 3, color: i === 2 ? '#0b1424' : C.cream}}>
                {x}
              </div>
            ))}
          </div>
        </>
      );
    }}
  </Shell>
);
