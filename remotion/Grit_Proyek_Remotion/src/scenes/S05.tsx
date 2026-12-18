import React from 'react';
import {Bg, Beam, C, Fog, Glow, KW, Layer, Motes, Raka, Shell, W, H, camAt, ease, easeOut, lerp, loop, rnd, seg, CamKey} from '../lib';

export const DUR5 = 20;
const NARR =
  'Pertama, interest. Temukan bidang yang membuatmu ingin tahu. Ketertarikan tidak selalu muncul sebagai panggilan besar; sering kali ia tumbuh melalui mencoba, mengamati, dan memberi diri waktu untuk mengenalinya.';

const CAM: CamKey[] = [
  [0, 0, 0, 1.0],
  [5.2, 0, 0, 1.06],
  [6.0, 1100, 0, 1.0],
  [11.0, 1100, 0, 1.06],
  [11.8, 2200, 0, 1.0],
  [19.2, 2200, 0, 1.1],
];

const Sparkle: React.FC<{x: number; y: number; r: number; o: number}> = ({x, y, r, o}) => (
  <path d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z`} fill={C.amberHot} opacity={o} />
);

export const S05: React.FC = () => (
  <Shell dur={DUR5} narr={NARR} a={1.0} intro={{kind: 'whip'}} outro={{kind: 'iris', cx: 540, cy: 790}} cam={CAM}>
    {(t) => {
      const v = Math.abs(camAt(CAM, t + 0.04).x - camAt(CAM, t - 0.04).x) / 0.08;
      const streak = Math.min(1, v / 1800);
      const flip = (t * 0.9) % 1;
      const ring = ease(seg(t, 13.0, 14.0));
      const ringR = lerp(520, 170, ring) - ease(seg(t, 17.5, 19)) * 20;
      const curious = ease(seg(t, 12.6, 13.4));
      return (
        <>
          <Layer d={0.25}>
            <Bg c1="#0e1d36" c2="#05070e" />
            <Glow x={300} y={500} r={600} color="244,185,90" opacity={0.18} />
            <Glow x={1500} y={600} r={600} color="140,195,203" opacity={0.16} />
            <Glow x={2600} y={700} r={600} color="244,185,90" opacity={0.2} />
          </Layer>
          <Layer d={0.5}>
            <Fog t={t} y={1000} opacity={0.09} />
          </Layer>
          {/* desk surface across world */}
          <Layer d={0.9}>
            <div style={{position: 'absolute', left: -400, top: 1180, width: 3800, height: 900, background: 'linear-gradient(180deg,#1f2a42,#0b101c)'}} />
            <div style={{position: 'absolute', left: -400, top: 1176, width: 3800, height: 5, background: C.amberDim, opacity: 0.6}} />
          </Layer>
          <Layer d={1.0}>
            {/* PANEL 1: book */}
            <div style={{position: 'absolute', left: 160, top: 640, width: 760, height: 500}}>
              <div style={{position: 'absolute', left: 0, top: 0, width: 370, height: 500, background: '#efe9dc', borderRadius: '10px 0 0 10px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)'}}>
                {Array.from({length: 11}).map((_, i) => (
                  <div key={i} style={{position: 'absolute', left: 34, top: 40 + i * 38, width: 230 + ((i * 41) % 80), height: 9, borderRadius: 4, background: '#2c3a55', opacity: 0.55}} />
                ))}
              </div>
              <div style={{position: 'absolute', left: 390, top: 0, width: 370, height: 500, background: '#f6f1e4', borderRadius: '0 10px 10px 0', boxShadow: '0 20px 40px rgba(0,0,0,0.5)'}}>
                {Array.from({length: 6}).map((_, i) => (
                  <div key={i} style={{position: 'absolute', left: 34, top: 40 + i * 38, width: 260, height: 9, borderRadius: 4, background: '#2c3a55', opacity: 0.55}} />
                ))}
                <div style={{position: 'absolute', left: 34, top: 280, width: 300, height: 170, borderRadius: 12, background: `linear-gradient(135deg, ${C.teal}, ${C.amber})`, opacity: 0.8}} />
              </div>
              <div style={{position: 'absolute', left: 380, top: 0, width: 370 * (1 - Math.abs(2 * flip - 1)), height: 500, background: '#f6f1e4', transform: `translateX(${flip < 0.5 ? 0 : -(370 * (1 - Math.abs(2 * flip - 1)))}px)`, boxShadow: '-10px 0 20px rgba(0,0,0,0.25)'}} />
            </div>
            <Raka x={150} y={1330} s={0.72} look={0.9} brow={0.3} mouth={0.2} blinkT={t} rim={C.amber} />
            {/* PANEL 2: sketch */}
            <div style={{position: 'absolute', left: 1100 + 190, top: 620, width: 700, height: 520, borderRadius: 12, background: '#f1ebdd', transform: 'rotate(-2deg)', boxShadow: '0 30px 60px rgba(0,0,0,0.55)'}} />
            <svg width={3400} height={H} style={{position: 'absolute', left: 0, top: 0}}>
              {(() => {
                const pr = easeOut(seg(t, 6.6, 10.6));
                const pts: string[] = [];
                for (let i = 0; i <= 120 * pr; i++) {
                  const a = i * 0.18;
                  const r = 8 + i * 1.5;
                  pts.push(`${1100 + 540 + Math.cos(a) * r},${880 + Math.sin(a) * r * 0.85}`);
                }
                return <polyline points={pts.join(' ')} fill="none" stroke="#1d3150" strokeWidth={5} strokeLinecap="round" />;
              })()}
            </svg>
            <Raka x={1100 + 150} y={1330} s={0.72} look={0.9} brow={0.4} mouth={0.3} blinkT={t + 1} rim={C.amber} />
            {/* PANEL 3: timeline animation */}
            <div style={{position: 'absolute', left: 2200 + 150, top: 640, width: 780, height: 520, borderRadius: 18, background: '#05070d', border: '5px solid #2a3550', boxShadow: '0 0 140px rgba(140,195,203,0.35)', overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 30, top: 40, width: 720, height: 250, borderRadius: 12, background: '#0f1c33'}}>
                <div style={{position: 'absolute', left: 60 + ((t * 120) % 520), top: 150 - Math.abs(Math.sin(t * 3)) * 110, width: 54, height: 54, borderRadius: '50%', background: C.amber, boxShadow: '0 0 30px rgba(244,185,90,0.7)'}} />
                <div style={{position: 'absolute', left: 20, top: 214, width: 680, height: 4, background: 'rgba(255,255,255,0.15)'}} />
              </div>
              {[0, 1].map((r) => (
                <div key={r} style={{position: 'absolute', left: 30, top: 320 + r * 80, width: 720, height: 56, borderRadius: 10, background: 'rgba(255,255,255,0.06)'}}>
                  {[0, 1, 2, 3, 4].map((k) => (
                    <div key={k} style={{position: 'absolute', left: 40 + k * 130 + r * 30, top: 14, width: 26, height: 26, background: k % 2 ? C.teal : C.amber, transform: 'rotate(45deg)'}} />
                  ))}
                </div>
              ))}
              <div style={{position: 'absolute', left: 30 + ((t * 70) % 680), top: 300, width: 3, height: 190, background: C.cream, opacity: 0.8}} />
            </div>
            <Raka x={2200 + 130} y={1330} s={0.72} look={0.9} brow={0.2 + curious * 0.8} mouth={0.2 + curious * 0.7} blinkT={t + 2} rim={C.amber} light={curious} />
            <svg width={3400} height={H} style={{position: 'absolute', left: 0, top: 0}}>
              <Sparkle x={2200 + 1000} y={620} r={26 * curious} o={curious} />
              <Sparkle x={2200 + 130} y={900} r={20 * curious} o={curious * (0.5 + 0.5 * loop(t, 2))} />
              <Sparkle x={2200 + 900} y={1180} r={16 * curious} o={curious} />
              {/* focus ring */}
              <circle cx={2200 + 540} cy={790} r={ringR} fill="none" stroke={C.amber} strokeWidth={6} opacity={ring * 0.95} strokeDasharray="30 16" transform={`rotate(${t * 20} ${2200 + 540} 790)`} />
            </svg>
          </Layer>
          <Layer d={1.2}>
            <Motes t={t} n={16} seed={52} />
          </Layer>
          {/* whip-pan streaks */}
          <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: streak}}>
            {Array.from({length: 22}).map((_, i) => (
              <rect key={i} x={rnd(i + 3) * 400} y={140 + rnd(i) * 1600} width={600 + rnd(i + 9) * 500} height={3 + rnd(i + 20) * 4} fill={C.cream} opacity={0.18} />
            ))}
          </svg>
          <KW t={t} a={1.4} text={'1. INTEREST\nKETERTARIKAN'} y={200} size={78} color={C.tealLite} b={18.0} />
        </>
      );
    }}
  </Shell>
);
