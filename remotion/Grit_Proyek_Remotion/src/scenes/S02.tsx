import React from 'react';
import {Bg, C, Fog, Glow, KW, Layer, Motes, Shell, W, H, ease, easeOut, lerp, loop, rnd, seg} from '../lib';

export const DUR2 = 18;
const NARR =
  'Dalam buku Grit, psikolog Angela Duckworth mengajak kita melihat keberhasilan dari sudut yang berbeda. Bukan hanya seberapa cepat seseorang memulai, tetapi seberapa konsisten ia mengejar tujuan yang benar-benar berarti.';

// top-down plant: rosette of leaves
const Plant: React.FC<{cx: number; cy: number; g: number; wilt?: number; stem?: number}> = ({cx, cy, g, wilt = 0, stem = 0}) => {
  const n = 9;
  return (
    <g>
      <circle cx={cx} cy={cy} r={120} fill="#2b1f1a" />
      <circle cx={cx} cy={cy} r={104} fill="#3a2a22" />
      {Array.from({length: n}).map((_, i) => {
        const ang = (i / n) * Math.PI * 2 + 0.4;
        const L = 20 + g * (60 + (i % 3) * 22) * (1 - wilt * 0.25);
        const x2 = cx + Math.cos(ang) * L;
        const y2 = cy + Math.sin(ang) * L;
        const nx = -Math.sin(ang) * (10 + g * 18);
        const ny = Math.cos(ang) * (10 + g * 18);
        const mx = (cx + x2) / 2;
        const my = (cy + y2) / 2;
        const col = wilt > 0 ? `hsl(${100 - wilt * 40}, ${40 - wilt * 15}%, ${34 + (i % 2) * 6}%)` : `hsl(${135 + (i % 3) * 8}, 45%, ${32 + (i % 2) * 8}%)`;
        return <path key={i} d={`M${cx} ${cy} Q${mx + nx} ${my + ny} ${x2} ${y2} Q${mx - nx} ${my - ny} ${cx} ${cy}Z`} fill={col} />;
      })}
      <circle cx={cx} cy={cy} r={8 + stem * 6} fill="#9ad08a" opacity={0.7} />
    </g>
  );
};

const Calendar: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => {
  const day = Math.floor(t * 3.2);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 380, height: 420, borderRadius: 18, background: C.cream, boxShadow: '0 20px 40px rgba(0,0,0,0.5)', transform: 'rotate(-4deg)'}}>
      <div style={{height: 80, background: C.amber, borderRadius: '18px 18px 0 0', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 34, color: C.navy, display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: 4}}>HARI KE-{Math.min(day, 99) + 1}</div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 8, padding: 18}}>
        {Array.from({length: 28}).map((_, i) => (
          <div key={i} style={{height: 40, borderRadius: 8, background: i < day % 29 ? C.amber : 'rgba(11,20,36,0.1)', opacity: i < day % 29 ? 0.9 : 1}} />
        ))}
      </div>
    </div>
  );
};

const Notebook: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 420, height: 520, borderRadius: 14, background: '#efe9dc', boxShadow: '0 24px 50px rgba(0,0,0,0.55)', transform: 'rotate(3deg)'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 38, height: 520, background: C.teal, borderRadius: '14px 0 0 14px'}} />
    <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 24, color: C.navy, position: 'absolute', left: 70, top: 26, letterSpacing: 2}}>CATATAN KEMAJUAN</div>
    {Array.from({length: 7}).map((_, i) => {
      const o = ease(seg(t, 9 + i * 0.7, 9.8 + i * 0.7));
      const struck = i % 3 === 1;
      return (
        <div key={i} style={{position: 'absolute', left: 70, top: 90 + i * 58, width: 310, opacity: o}}>
          <div style={{width: 120 + ((i * 53) % 170), height: 12, borderRadius: 6, background: '#1d3150', opacity: 0.8}} />
          <div style={{marginTop: 10, width: 60 + ((i * 37) % 140), height: 8, borderRadius: 4, background: '#8a93a6'}} />
          {struck && <div style={{position: 'absolute', left: -6, top: 2, width: 130 + ((i * 53) % 170), height: 5, background: '#c0462d', transform: 'rotate(-2deg)'}} />}
          {i % 2 === 0 && <div style={{position: 'absolute', right: -4, top: -4, width: 22, height: 22, borderRadius: '50%', border: `4px solid ${C.amber}`}} />}
        </div>
      );
    })}
  </div>
);

export const S02: React.FC = () => (
  <Shell
    dur={DUR2}
    narr={NARR}
    a={1.0}
    intro={{kind: 'rect', cx: 575, cy: 940}}
    outro={{kind: 'hline', cy: 760}}
    cam={[
      [0, 0, 0, 1.0],
      [8.0, -20, 0, 1.0],
      [10.0, -150, 150, 1.15],
      [17.0, -330, 380, 1.5],
    ]}
  >
    {(t) => {
      // plant A: fast then plateau + slight wilt; plant B: steady
      const gA = t < 6 ? easeOut(t / 6) * 0.9 : 0.9 + loop(t, 5) * 0.01;
      const wiltA = ease(seg(t, 7, 14)) * 0.8;
      const gB = lerp(0.1, 1.0, ease(seg(t, 0.5, 16)));
      const waterT = mod2(t, 2.4);
      return (
        <>
          <Layer d={0.3}>
            <div style={{position: 'absolute', inset: -300, background: 'linear-gradient(180deg,#1b2336,#10172a)'}} />
            {Array.from({length: 14}).map((_, i) => (
              <div key={i} style={{position: 'absolute', left: -300, top: -300 + i * 190, width: W + 600, height: 2, background: 'rgba(244,185,90,0.06)'}} />
            ))}
            {/* sun patch: plant A has a sunnier spot */}
            <Glow x={260} y={640} r={520} color="255,214,140" opacity={0.28} />
          </Layer>
          <Layer d={0.5}>
            <Fog t={t} opacity={0.07} y={900} />
          </Layer>
          <Layer d={1.0}>
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
              <Plant cx={260} cy={640} g={gA} wilt={wiltA} />
              <Plant cx={640} cy={1090} g={gB} stem={gB} />
              {/* watering can droplets for B */}
              {Array.from({length: 5}).map((_, i) => {
                const tt = (waterT + i * 0.16) % 0.8;
                return <circle key={i} cx={790 - i * 6} cy={930 + tt * 150} r={7} fill={C.tealLite} opacity={tt < 0.7 ? 0.85 : 0} />;
              })}
              <rect x={800} y={850} width={120} height={64} rx={12} fill="#3a4e66" transform="rotate(-24 860 880)" />
              <rect x={910} y={830} width={80} height={14} rx={6} fill="#3a4e66" transform="rotate(-24 860 880)" />
            </svg>
            <div style={{position: 'absolute', left: 190, top: 800, fontFamily: 'Montserrat', fontWeight: 600, fontSize: 28, color: C.tealLite, opacity: ease(seg(t, 4, 5)) * 0.9}}>cepat</div>
            <div style={{position: 'absolute', left: 560, top: 1230, fontFamily: 'Montserrat', fontWeight: 600, fontSize: 28, color: C.amber, opacity: ease(seg(t, 8, 9)) * 0.9}}>dirawat rutin</div>
          </Layer>
          <Layer d={1.0}>
            <Calendar x={610} y={470} t={t} />
          </Layer>
          <Layer d={1.25}>
            <Notebook x={40} y={1040} t={t} />
          </Layer>
          <Layer d={1.4}>
            <Motes t={t} n={14} seed={21} color="255,230,180" />
          </Layer>
          <KW t={t} a={1.2} text={'BAKAT BUKAN\nSELURUH CERITA'} y={190} size={78} b={8.3} />
        </>
      );
    }}
  </Shell>
);

function mod2(a: number, n: number) {
  return ((a % n) + n) % n;
}
