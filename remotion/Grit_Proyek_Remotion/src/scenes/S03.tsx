import React from 'react';
import {Bg, C, Fog, Glow, KW, Layer, Motes, Raka, Shell, W, H, ease, easeOut, lerp, loop, rnd, seg, Beam} from '../lib';

export const DUR3 = 20;
const NARR =
  'Grit adalah gabungan passion dan perseverance: ketertarikan yang bertahan, serta ketekunan untuk terus bergerak menuju tujuan jangka panjang. Bukan semangat sesaat, melainkan komitmen yang dibangun dari waktu ke waktu.';

const VPY = 900; // vanishing point y
export const S03: React.FC = () => (
  <Shell
    dur={DUR3}
    narr={NARR}
    a={1.0}
    intro={{kind: 'hline', cy: 760}}
    outro={{kind: 'graph'}}
    cam={[
      [0, 0, 60, 1.05],
      [9, 0, 0, 1.0],
      [19.2, 0, -30, 1.08],
    ]}
  >
    {(t) => {
      const pa = ease(seg(t, 4.6, 6.2));
      const pb = ease(seg(t, 7.8, 9.4));
      const eq = ease(seg(t, 11.0, 11.8));
      const lock = ease(seg(t, 12.4, 13.2));
      const thump = Math.max(0, 1 - seg(t, 12.4, 13.0));
      return (
        <>
          <Layer d={0.2}>
            <div style={{position: 'absolute', inset: -300, background: `linear-gradient(180deg,#07101f 0%, #12284a 38%, #3a4a62 50%, #0b1424 52%, #070b14 100%)`}} />
            {/* stars */}
            {Array.from({length: 40}).map((_, i) => (
              <div key={i} style={{position: 'absolute', left: rnd(i) * W, top: 120 + rnd(i + 4) * 600, width: 3, height: 3, borderRadius: '50%', background: C.cream, opacity: 0.25 + 0.5 * (0.5 + 0.5 * loop(t, 4 + rnd(i) * 2, i))}} />
            ))}
            <Glow x={540} y={VPY} r={700} color="244,185,90" opacity={0.32} />
          </Layer>
          <Layer d={0.45}>
            {/* distant ridges */}
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
              <path d={`M-100 ${VPY} L 120 ${VPY - 110} L 280 ${VPY - 40} L 470 ${VPY - 160} L 640 ${VPY - 50} L 840 ${VPY - 130} L 1180 ${VPY} Z`} fill="#0d1a30" />
              <path d={`M-100 ${VPY} L 60 ${VPY - 60} L 230 ${VPY - 20} L 420 ${VPY - 80} L 700 ${VPY - 20} L 980 ${VPY - 70} L 1180 ${VPY} Z`} fill="#0a1426" />
            </svg>
            <Fog t={t} y={VPY + 40} opacity={0.14} color="140,170,210" />
          </Layer>
          <Layer d={0.9}>
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
              <defs>
                <linearGradient id="pathG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#3a4a62" />
                  <stop offset="1" stopColor="#141b2c" />
                </linearGradient>
              </defs>
              <polygon points={`${540 - 14},${VPY} ${540 + 14},${VPY} ${540 + 640},${H} ${540 - 640},${H}`} fill="url(#pathG)" />
              <polygon points={`${540 - 14},${VPY} ${540 + 14},${VPY} ${540 + 640},${H} ${540 - 640},${H}`} fill="none" stroke={C.amber} strokeOpacity="0.35" strokeWidth="3" />
              {/* footprints appear in sequence */}
              {Array.from({length: 14}).map((_, i) => {
                const f = i / 14;
                const o = ease(seg(t, 1.0 + i * 0.28, 1.5 + i * 0.28));
                const depth = Math.pow(f, 1.8);
                const y = lerp(VPY + 24, H - 60, 1 - depth);
                const sc = lerp(0.18, 1.5, 1 - depth);
                const side = i % 2 ? 1 : -1;
                const x = 540 + side * 60 * sc;
                return (
                  <g key={i} opacity={o * 0.85}>
                    <ellipse cx={x} cy={y} rx={26 * sc} ry={44 * sc} fill={C.amber} opacity={0.7} />
                    <ellipse cx={x} cy={y + 52 * sc} rx={18 * sc} ry={16 * sc} fill={C.amber} opacity={0.7} />
                  </g>
                );
              })}
            </svg>
            <Raka x={540} y={VPY + 70} s={0.2} view="back" rim={C.amber} />
          </Layer>
          <Layer d={1.0}>
            <Motes t={t} n={22} seed={31} />
          </Layer>

          {/* words */}
          <div style={{position: 'absolute', left: 0, top: 360, width: W, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800, color: C.cream}}>
            <div style={{fontSize: 106, letterSpacing: 12, color: C.amber, opacity: pa, transform: `translateX(${(1 - pa) * -420}px)`, textShadow: '0 0 40px rgba(244,185,90,0.55)'}}>PASSION</div>
            <div style={{fontSize: 56, opacity: eq, color: C.cream, margin: '8px 0'}}>+</div>
            <div style={{fontSize: 66, letterSpacing: 6, color: C.tealLite, opacity: pb, transform: `translateX(${(1 - pb) * 420}px)`, textShadow: '0 0 36px rgba(140,195,203,0.5)'}}>PERSEVERANCE</div>
            <div style={{fontSize: 56, opacity: lock, margin: '10px 0 0'}}>=</div>
            <div style={{fontSize: 170 + thump * 12, letterSpacing: 24 - lock * 10, color: C.cream, opacity: lock, textShadow: `0 0 ${50 + thump * 40}px rgba(244,185,90,${0.55 + thump * 0.3})`}}>GRIT</div>
          </div>
          <KW t={t} a={14.0} text="ketertarikan yang bertahan + ketekunan jangka panjang" y={880} size={32} weight={600} color={C.tealLite} track={1} w={760} b={18} />
        </>
      );
    }}
  </Shell>
);
