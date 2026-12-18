import React from 'react';
import {Bg, Beam, C, Fog, Glow, KW, Layer, Motes, Person, Raka, Shell, W, H, ease, easeOut, lerp, loop, rnd, seg} from '../lib';

export const DUR7 = 22;
const NARR =
  "Ketiga, purpose. Hubungkan tujuan pribadi dengan manfaat yang lebih luas. Ketika kemampuanmu membantu orang lain, pekerjaan terasa punya arah. Kamu tidak hanya bertanya, 'Apa yang bisa aku dapat?' tetapi juga, 'Apa yang bisa aku berikan?'";

const Bulb: React.FC<{x: number; y: number; o: number}> = ({x, y, o}) => (
  <g opacity={o} transform={`translate(${x} ${y - (1 - o) * 14})`}>
    <circle cx={0} cy={0} r={22} fill={C.amberHot} />
    <rect x={-9} y={20} width={18} height={12} rx={3} fill={C.amberDim} />
    {[-60, -30, 0, 30, 60].map((a) => (
      <line key={a} x1={Math.sin((a * Math.PI) / 180) * 32} y1={-Math.cos((a * Math.PI) / 180) * 32} x2={Math.sin((a * Math.PI) / 180) * 44} y2={-Math.cos((a * Math.PI) / 180) * 44} stroke={C.amberHot} strokeWidth={4} strokeLinecap="round" />
    ))}
  </g>
);

export const S07: React.FC = () => (
  <Shell
    dur={DUR7}
    narr={NARR}
    a={1.0}
    intro={{kind: 'dotflood', cx: 760, cy: 640}}
    outro={{kind: 'bloom', cx: 540, cy: 700}}
    cam={[
      [0, 0, -60, 1.55],
      [3.0, 0, -60, 1.55],
      [9.0, 0, 0, 1.0],
      [16, 0, 0, 1.04],
    ]}
  >
    {(t) => {
      const b1 = ease(seg(t, 11.5, 12.2)) * (1 - ease(seg(t, 14.5, 15.0)));
      const b2 = ease(seg(t, 13.6, 14.3)) * (1 - ease(seg(t, 17.0, 17.6)));
      const cycle = (loop(t, 3) + 1) * 0.5;
      const nod = (k: number) => (t > 10 ? Math.sin(t * 2.2 + k) * 4 : 0);
      const drop = (i: number) => {
        const f = ((t * 0.35 + i * 0.25) % 1);
        return f;
      };
      return (
        <>
          <Layer d={0.25}>
            <Bg c1="#1a2c4a" c2="#080c18" />
            <div style={{position: 'absolute', left: 60, top: 260, width: 280, height: 560, borderRadius: 10, background: 'linear-gradient(180deg,#27406a,#12203a)', opacity: 0.9}} />
            <Glow x={200} y={520} r={520} color="255,214,150" opacity={0.3} />
          </Layer>
          <Layer d={0.5}>
            <Beam x={200} y={300} angle={35} spread={30} len={1700} color="255,214,150" opacity={0.16} />
            <Fog t={t} y={1100} opacity={0.08} color="200,180,140" />
          </Layer>
          {/* wall screen with Raka's educational visual (water cycle) */}
          <Layer d={0.8}>
            <div style={{position: 'absolute', left: 190, top: 380, width: 700, height: 560, borderRadius: 20, background: '#0a1426', border: '5px solid #2a3550', boxShadow: '0 0 120px rgba(140,195,203,0.3)', overflow: 'hidden'}}>
              <svg width={700} height={560}>
                <rect width={700} height={560} fill="#0f2038" />
                <circle cx={110} cy={110} r={52} fill={C.amber} />
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <line key={i} x1={110 + Math.cos(i * 0.785) * 66} y1={110 + Math.sin(i * 0.785) * 66} x2={110 + Math.cos(i * 0.785) * 86} y2={110 + Math.sin(i * 0.785) * 86} stroke={C.amber} strokeWidth={6} strokeLinecap="round" />
                ))}
                <g fill={C.cream}>
                  <ellipse cx={470} cy={150} rx={100} ry={48} />
                  <ellipse cx={410} cy={170} rx={62} ry={36} />
                  <ellipse cx={540} cy={172} rx={66} ry={36} />
                </g>
                {[0, 1, 2, 3].map((i) => (
                  <ellipse key={i} cx={420 + i * 38} cy={230 + drop(i) * 170} rx={8} ry={13} fill={C.tealLite} opacity={1 - drop(i)} />
                ))}
                <path d="M0 440 Q170 380 340 440 T700 430 L700 560 L0 560Z" fill={C.teal} opacity={0.8} />
                <path d="M120 400 C 120 300, 200 260, 290 250" fill="none" stroke={C.amberHot} strokeWidth={5} strokeDasharray="14 10" />
                <path d="M290 250 l-26 4 l12 -22" fill={C.amberHot} />
                <path d="M520 220 C 560 300, 520 380, 480 420" fill="none" stroke={C.cream} strokeWidth={5} strokeDasharray="14 10" opacity={0.8} />
              </svg>
            </div>
          </Layer>
          <Layer d={1.0}>
            <div style={{position: 'absolute', left: -50, top: 1170, width: W + 100, height: 800, background: 'linear-gradient(180deg,#25304a,#0b101c)'}} />
            <div style={{position: 'absolute', left: -50, top: 1166, width: W + 100, height: 5, background: C.amberDim, opacity: 0.7}} />
            {/* group (back to front): receivers of the benefit */}
            <Person x={370} y={1235} s={0.62} color="#1a2a4a" nod={nod(0)} />
            <Person x={560} y={1235} s={0.62} color="#2a2f44" hair="#1a1410" glasses nod={nod(1)} tall />
            <Person x={760} y={1235} s={0.62} color="#1f3a44" nod={nod(2)} />
            <Person x={930} y={1235} s={0.6} color="#2a3550" hair="#2a1c10" nod={nod(3)} />
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
              <Bulb x={560} y={960} o={b1} />
              <Bulb x={760} y={970} o={b2} />
            </svg>
            <Raka x={140} y={1400} s={0.78} look={0.9} brow={0.3} mouth={0.5} blinkT={t} rim={C.amber} light={0.7} />
          </Layer>
          <Layer d={1.3}>
            <Motes t={t} n={16} seed={71} color="255,220,170" />
          </Layer>
          <KW t={t} a={5.0} text={'3. PURPOSE\nTUJUAN BERMAKNA'} y={170} size={72} color={C.tealLite} />
        </>
      );
    }}
  </Shell>
);
