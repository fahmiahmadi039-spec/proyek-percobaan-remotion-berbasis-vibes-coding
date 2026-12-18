import React from 'react';
import {Bg, Beam, C, Fog, Glow, KW, Layer, Motes, Shell, W, H, ease, easeOut, lerp, loop, rnd, seg} from '../lib';

export const DUR11 = 28;
const NARR =
  'Mulailah sederhana. Pilih satu tujuan jangka panjang. Tentukan latihan kecil yang bisa dilakukan secara teratur. Catat apa yang membaik, minta umpan balik, dan evaluasi setiap pekan. Rayakan kemajuan, bukan hanya hasil akhir. Konsistensi yang realistis lebih kuat daripada janji besar yang cepat padam.';

const ROWS = [
  {label: 'TUJUAN', a: 2.0, y: 360},
  {label: 'LATIHAN', a: 7.0, y: 600},
  {label: 'UMPAN BALIK', a: 12.0, y: 840},
  {label: 'EVALUASI', a: 17.0, y: 1080},
];

const Tick: React.FC<{x: number; y: number; o: number}> = ({x, y, o}) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * o})`}>
    <circle r={34} fill={C.amber} />
    <path d="M-16 0 l11 13 l22 -26" stroke="#0b1424" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

export const S11: React.FC = () => (
  <Shell
    dur={DUR11}
    narr={NARR}
    a={1.0}
    intro={{kind: 'checks'}}
    outro={{kind: 'rise'}}
    cam={[
      [0, 0, 60, 1.0],
      [6.5, 0, 0, 1.0],
      [8.5, -150, 80, 1.5],
      [11.0, -150, 80, 1.5],
      [12.4, 0, 0, 1.0],
      [17.0, 0, 0, 1.0],
      [19, 20, -140, 1.2],
      [22, 20, -140, 1.2],
      [23.6, 0, 0, 1.0],
      [27, 0, -20, 1.04],
    ]}
  >
    {(t) => {
      const day = Math.floor(t * 1.4);
      return (
        <>
          <Layer d={0.3}>
            <Bg c1="#141f36" c2="#070a14" angle={170} />
            <Glow x={540} y={600} r={900} color="244,185,90" opacity={0.14} />
          </Layer>
          <Layer d={0.5}>
            <Beam x={940} y={160} angle={125} spread={30} len={1700} color="255,214,150" opacity={0.14} />
            <Fog t={t} y={1000} opacity={0.07} />
          </Layer>
          <Layer d={1.0}>
            <div style={{position: 'absolute', left: 60, top: 300, width: 960, height: 1000, borderRadius: 24, background: '#f1ebdd', boxShadow: '0 40px 90px rgba(0,0,0,0.6)', opacity: 0.97}} />
            {ROWS.map((r, i) => {
              const o = ease(seg(t, r.a, r.a + 0.9));
              return (
                <div key={i} style={{position: 'absolute', left: 90, top: r.y + (1 - o) * 40, width: 900, height: 200, opacity: o}}>
                  <div style={{position: 'absolute', left: 0, top: 0, width: 880, height: 190, borderRadius: 18, background: '#e3dccb'}} />
                  <div style={{position: 'absolute', left: 0, top: 0, width: 56, height: 190, borderRadius: '18px 0 0 18px', background: i % 2 ? C.teal : C.amber}} />
                  <div style={{position: 'absolute', left: 84, top: 20, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 28, letterSpacing: 3, color: '#0b1424'}}>{i + 1}. {r.label}</div>
                  {i === 0 && (
                    <svg width={800} height={190} style={{position: 'absolute', left: 80, top: 0}}>
                      <line x1={60} y1={150} x2={60} y2={70} stroke="#0b1424" strokeWidth={6} />
                      <polygon points="60,70 150,95 60,120" fill={C.amber} />
                      <rect x={220} y={90} width={420} height={14} rx={7} fill="#1d3150" opacity={0.6} />
                      <rect x={220} y={122} width={280} height={12} rx={6} fill="#8a93a6" />
                    </svg>
                  )}
                  {i === 1 && (
                    <div style={{position: 'absolute', left: 84, top: 78, display: 'flex', gap: 14}}>
                      {['S', 'S', 'R', 'K', 'J', 'S', 'M'].map((d, k) => {
                        const done = ease(seg(t, r.a + 1.4 + k * 0.5, r.a + 1.9 + k * 0.5));
                        return (
                          <div key={k} style={{width: 92, height: 92, borderRadius: 14, background: done > 0.5 ? C.amber : '#cfc8b6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 30, color: '#0b1424', transform: `scale(${0.9 + 0.1 * done})`}}>
                            {d}
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {i === 2 && (
                    <svg width={800} height={190} style={{position: 'absolute', left: 80, top: 0}}>
                      <rect x={20} y={70} width={430} height={90} rx={14} fill={C.teal} />
                      <polygon points="60,160 90,160 60,188" fill={C.teal} />
                      <rect x={44} y={92} width={300} height={10} rx={5} fill="#f4f1ea" />
                      <rect x={44} y={118} width={220} height={10} rx={5} fill="#f4f1ea" opacity={0.7} />
                      <rect x={500} y={80} width={220} height={74} rx={10} fill="#f4d97a" transform="rotate(3 600 120)" />
                      <rect x={520} y={100} width={150} height={9} rx={4} fill="#2a2210" opacity={0.6} transform="rotate(3 600 120)" />
                    </svg>
                  )}
                  {i === 3 && (
                    <svg width={800} height={190} style={{position: 'absolute', left: 80, top: 0}}>
                      <polyline points="20,150 140,120 240,132 360,90 470,100 600,56 720,44" fill="none" stroke="#1d3150" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1000" strokeDashoffset={1000 * (1 - ease(seg(t, r.a + 1, r.a + 3.5)))} />
                      <circle cx={720} cy={44} r={12} fill={C.amber} opacity={ease(seg(t, r.a + 3.2, r.a + 3.8))} />
                    </svg>
                  )}
                </div>
              );
            })}
            {/* arrows between rows */}
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
              {[0, 1, 2].map((i) => (
                <path key={i} d={`M540 ${ROWS[i].y + 196} l0 38 m-14 -14 l14 14 l14 -14`} stroke="#0b1424" strokeWidth={6} fill="none" strokeLinecap="round" opacity={ease(seg(t, ROWS[i + 1].a - 0.4, ROWS[i + 1].a + 0.3))} />
              ))}
              {/* checklist ticks */}
              {ROWS.map((r, i) => (
                <Tick key={i} x={940} y={r.y + 95} o={ease(seg(t, 21.2 + i * 0.9, 21.7 + i * 0.9))} />
              ))}
            </svg>
          </Layer>
          <Layer d={1.3}>
            <Motes t={t} n={18} seed={111} color="255,220,170" />
          </Layer>
          <KW t={t} a={1.0} text={'TUJUAN → LATIHAN →\nUMPAN BALIK → EVALUASI'} y={150} size={44} track={3} w={1000} b={8.0} />
          <KW t={t} a={12.2} text={'TUJUAN → LATIHAN →\nUMPAN BALIK → EVALUASI'} y={150} size={44} track={3} w={1000} b={26.2} />
        </>
      );
    }}
  </Shell>
);
