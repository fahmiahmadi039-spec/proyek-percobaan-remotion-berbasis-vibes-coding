import React from 'react';
import {Bg, C, Fog, Glow, KW, Layer, Motes, Shell, W, H, ease, easeOut, lerp, loop, seg} from '../lib';

export const DUR10 = 20;
const NARR =
  'Ada perbedaan antara tekun dan keras kepala. Kamu boleh mengganti metode, memperbaiki target kecil, bahkan mengubah arah ketika bukti menunjukkan cara lama tidak sehat atau tidak lagi masuk akal. Jaga tujuan bermakna, bukan ego.';

type P = [number, number];
const START: P = [540, 1290];
const J: P = [540, 900];
const base: P[] = [START, J];
const oldR: P[] = [J, [400, 860], [270, 760], [215, 620]];
const loopR: P[] = [J, [600, 780], [500, 700], [620, 620], [540, 540]];
const newR: P[] = [J, [700, 830], [820, 740], [880, 640], [860, 520]];

const plen = (p: P[]) => p.reduce((a, q, i) => (i ? a + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
const part = (p: P[], f: number): P[] => {
  let rem = f * plen(p);
  const out: P[] = [p[0]];
  for (let i = 1; i < p.length; i++) {
    const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (rem >= d) {
      out.push(p[i]);
      rem -= d;
    } else {
      const k = rem / d;
      out.push([lerp(p[i - 1][0], p[i][0], k), lerp(p[i - 1][1], p[i][1], k)]);
      break;
    }
  }
  return out;
};
const pts = (p: P[]) => p.map((q) => q.join(',')).join(' ');
const tip = (p: P[], f: number): P => {
  const q = part(p, f);
  return q[q.length - 1];
};

export const S10: React.FC = () => (
  <Shell
    dur={DUR10}
    narr={NARR}
    a={1.0}
    intro={{kind: 'diag'}}
    outro={{kind: 'checks'}}
    cam={[
      [0, 0, 0, 1.0],
      [9.0, 0, 0, 1.0],
      [10.2, 0, -80, 1.25],
      [12.0, 0, -80, 1.25],
      [19, 20, -40, 1.1],
    ]}
  >
    {(t) => {
      const toJ = easeOut(seg(t, 1.6, 3.6));
      const goOld = ease(seg(t, 4.0, 7.0));
      const back = ease(seg(t, 8.0, 9.6));
      const goNew = ease(seg(t, 12.4, 18.0));
      const newDraw = easeOut(seg(t, 10.4, 12.4));
      const oldFade = 1 - ease(seg(t, 9.2, 10.4));
      const wall = ease(seg(t, 6.6, 7.2));
      // marker position
      let m: P;
      if (t < 4) m = tip(base, toJ);
      else if (t < 7.6) m = tip(oldR, goOld);
      else if (t < 12.4) m = tip([oldR[oldR.length - 1], oldR[2], oldR[1], J], back);
      else m = tip(newR, goNew);
      const flag = ease(seg(t, 16.8, 18));
      return (
        <>
          <Layer d={0.3}>
            <Bg c1="#0f2a33" c2="#070b14" angle={160} />
            <Glow x={880} y={560} r={600} color="244,185,90" opacity={0.16 * (0.5 + flag)} />
          </Layer>
          <Layer d={0.6}>
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
              {Array.from({length: 18}).map((_, i) => (
                <line key={'g' + i} x1={-100} x2={W + 100} y1={300 + i * 100} y2={300 + i * 100} stroke="#8cc3cb" strokeOpacity="0.06" />
              ))}
              {Array.from({length: 12}).map((_, i) => (
                <line key={'v' + i} y1={200} y2={1700} x1={i * 100} x2={i * 100} stroke="#8cc3cb" strokeOpacity="0.06" />
              ))}
            </svg>
            <Fog t={t} y={900} opacity={0.07} />
          </Layer>
          <Layer d={1.0}>
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
              {/* roads */}
              {[base, oldR, loopR, newR].map((r, i) => (
                <polyline key={i} points={pts(r)} fill="none" stroke="#2a3a52" strokeWidth={46} strokeLinejoin="round" strokeLinecap="round" opacity={i === 3 ? 0.35 + 0.65 * newDraw : 1} />
              ))}
              {[base, oldR, loopR, newR].map((r, i) => (
                <polyline key={'d' + i} points={pts(r)} fill="none" stroke="#cdd6e0" strokeOpacity={0.25} strokeWidth={3} strokeDasharray="16 14" />
              ))}
              {/* dead end wall */}
              <g opacity={wall * oldFade + wall * 0.3 * (1 - oldFade)}>
                <rect x={170} y={575} width={110} height={22} rx={4} fill="#c0462d" />
                <path d="M190 540 l70 -70 M260 540 l-70 -70" stroke="#c0462d" strokeWidth={10} strokeLinecap="round" transform="translate(0 -30)" />
              </g>
              {/* loop route end marker */}
              <circle cx={540} cy={540} r={14} fill="#8a93a6" opacity={0.6} />
              {/* old route (amber) fading */}
              <polyline points={pts(part(oldR, goOld))} fill="none" stroke={C.amber} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={0.15 + 0.85 * oldFade} strokeDasharray={oldFade < 1 ? '18 14' : undefined} />
              {/* new route glow */}
              <polyline points={pts(part(newR, newDraw))} fill="none" stroke={C.amber} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 14px rgba(244,185,90,0.8))'}} />
              {/* start + goal */}
              <circle cx={START[0]} cy={START[1]} r={20} fill="none" stroke={C.cream} strokeWidth={5} />
              <g transform={`translate(${newR[4][0]} ${newR[4][1]})`}>
                <line x1={0} y1={0} x2={0} y2={-90} stroke={C.cream} strokeWidth={6} />
                <polygon points="0,-90 62,-70 0,-50" fill={C.amber} />
                <circle cx={0} cy={0} r={46 + flag * 24} fill="none" stroke={C.amber} strokeWidth={4} opacity={0.6 * (1 - 0.5 * flag)} />
              </g>
              {/* Raka marker */}
              <circle cx={m[0]} cy={m[1]} r={30} fill="rgba(244,185,90,0.25)" />
              <circle cx={m[0]} cy={m[1]} r={19} fill={C.amber} stroke="#0b1424" strokeWidth={5} />
            </svg>
          </Layer>
          <Layer d={1.3}>
            <Motes t={t} n={14} seed={101} color="140,195,203" />
          </Layer>
          <KW t={t} a={1.5} text={'TEKUN TIDAK SAMA DENGAN\nKERAS KEPALA'} y={170} size={62} b={17.8} />
        </>
      );
    }}
  </Shell>
);
