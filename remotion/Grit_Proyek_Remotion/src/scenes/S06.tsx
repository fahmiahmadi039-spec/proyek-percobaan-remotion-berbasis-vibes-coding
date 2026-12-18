import React from 'react';
import {Bg, Beam, C, Fog, Glow, KW, Layer, Motes, Shell, W, H, ease, easeOut, lerp, loop, mod, rnd, seg} from '../lib';

export const DUR6 = 22;
const NARR =
  'Kedua, practice. Jangan hanya mengulang hal yang sudah dikuasai. Pilih satu bagian yang masih lemah, latih dengan fokus, cari masukan, lalu perbaiki. Kemajuan sering lahir dari latihan kecil yang terarah.';

// curve editor sampled in local 0..1
const N = 40;
const bumpy = (i: number) => {
  const x = i / N;
  return 0.15 + 0.7 * x + (rnd(i * 3.1) - 0.5) * 0.32 * Math.sin(x * Math.PI);
};
const smooth = (i: number) => {
  const x = i / N;
  return 0.15 + 0.7 * (x * x * (3 - 2 * x));
};

const PX = 100;
const PY = 380;
const PW = 880;
const PH = 560;

export const S06: React.FC = () => (
  <Shell
    dur={DUR6}
    narr={NARR}
    a={1.0}
    intro={{kind: 'iris', cx: 540, cy: 790}}
    outro={{kind: 'dotflood', cx: 760, cy: 640}}
    cam={[
      [0, 0, 0, 1.0],
      [6.5, 0, 0, 1.0],
      [8.2, -260, 60, 1.5],
      [12.0, -260, 60, 1.5],
      [14.2, 0, 0, 1.0],
      [21, 0, -20, 1.05],
    ]}
  >
    {(t) => {
      const m = ease(seg(t, 12.2, 14.4));
      const draw = easeOut(seg(t, 1.4, 4.0));
      const pts = Array.from({length: N + 1}).map((_, i) => {
        const y = lerp(bumpy(i), smooth(i), m);
        return [PX + 30 + (i / N) * (PW - 60), PY + PH - 40 - y * (PH - 100)] as [number, number];
      });
      const shown = pts.slice(0, Math.max(2, Math.floor(draw * N) + 1));
      const kfIdx = [0, 8, 16, 24, 32, 40];
      const note = ease(seg(t, 9.0, 9.8)) * (1 - ease(seg(t, 14.2, 14.8)));
      const curs = (() => {
        const k = pts[24];
        const toK = ease(seg(t, 5.5, 8.0));
        const away = ease(seg(t, 12.2, 13.8));
        return [lerp(lerp(PX + 700, k[0] + 20, toK), PX + 780, away), lerp(lerp(PY + 100, k[1] + 20, toK), PY + 120, away)];
      })();
      // preview balls
      const cyc = mod(t, 2.4) / 2.4;
      const ballJerky = Math.floor(cyc * 7) / 7;
      const bY = (f: number, sm: boolean) => 200 - (sm ? Math.sin(f * Math.PI) : Math.abs(Math.sin(Math.floor(f * 7) * 1.9))) * 150;
      const showAfter = ease(seg(t, 13.0, 13.8));
      return (
        <>
          <Layer d={0.3}>
            <Bg c1="#102038" c2="#05070e" />
            <Glow x={540} y={700} r={760} color="140,195,203" opacity={0.18} />
          </Layer>
          <Layer d={0.5}>
            <Fog t={t} y={1100} opacity={0.08} />
          </Layer>
          <Layer d={1.0}>
            <div style={{position: 'absolute', left: PX - 18, top: PY - 18, width: PW + 36, height: PH + 36, borderRadius: 26, background: '#05070d', border: '5px solid #2a3550', boxShadow: '0 0 140px rgba(140,195,203,0.3)'}} />
            <div style={{position: 'absolute', left: PX, top: PY, width: PW, height: PH, borderRadius: 14, background: '#0a1426'}} />
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
              {Array.from({length: 8}).map((_, i) => (
                <line key={'h' + i} x1={PX} x2={PX + PW} y1={PY + 40 + i * 70} y2={PY + 40 + i * 70} stroke="#ffffff" strokeOpacity="0.06" />
              ))}
              {Array.from({length: 12}).map((_, i) => (
                <line key={'v' + i} y1={PY} y2={PY + PH} x1={PX + 40 + i * 72} x2={PX + 40 + i * 72} stroke="#ffffff" strokeOpacity="0.06" />
              ))}
              <polyline points={shown.map((p) => p.join(',')).join(' ')} fill="none" stroke={m > 0.5 ? C.amber : C.tealLite} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
              {kfIdx.map((k) => (k <= draw * N ? <rect key={k} x={pts[k][0] - 12} y={pts[k][1] - 12} width={24} height={24} fill={k === 24 ? C.amber : C.cream} transform={`rotate(45 ${pts[k][0]} ${pts[k][1]})`} /> : null))}
              {/* highlight the weak keyframe */}
              {t > 7.6 && t < 12.6 && <circle cx={pts[24][0]} cy={pts[24][1]} r={34 + 5 * loop(t, 1.2)} fill="none" stroke={C.amber} strokeWidth={4} strokeDasharray="12 8" />}
              {/* cursor */}
              <path d={`M${curs[0]} ${curs[1]} l0 34 l9 -9 l9 20 l9 -4 l-9 -20 l13 0 Z`} fill={C.cream} stroke="#0b1424" strokeWidth={2} />
            </svg>
            {/* feedback note */}
            <div style={{position: 'absolute', left: 130, top: 420, width: 340, padding: '18px 22px', borderRadius: 8, background: '#f4d97a', transform: 'rotate(3deg)', opacity: note, boxShadow: '0 14px 28px rgba(0,0,0,0.5)', fontFamily: 'Montserrat', fontWeight: 600, fontSize: 28, color: '#2a2210', lineHeight: 1.25}}>
              Masukan: gerakannya terlalu patah. Perhalus bagian tengah.
            </div>
          </Layer>
          {/* before / after previews */}
          <Layer d={1.0}>
            <div style={{position: 'absolute', left: 100, top: 1000, width: 420, height: 300, borderRadius: 18, background: '#0a1426', border: '3px solid #2a3550', overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 16, top: 12, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 22, letterSpacing: 3, color: C.tealLite}}>SEBELUM</div>
              <div style={{position: 'absolute', left: 30 + ballJerky * 320, top: bY(ballJerky, false) + 40, width: 50, height: 50, borderRadius: '50%', background: C.cream}} />
            </div>
            <div style={{position: 'absolute', left: 560, top: 1000, width: 420, height: 300, borderRadius: 18, background: '#0a1426', border: `3px solid ${showAfter > 0.5 ? C.amber : '#2a3550'}`, overflow: 'hidden', opacity: 0.35 + 0.65 * showAfter}}>
              <div style={{position: 'absolute', left: 16, top: 12, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 22, letterSpacing: 3, color: C.amber}}>SESUDAH</div>
              <div style={{position: 'absolute', left: 30 + cyc * 320, top: bY(cyc, true) + 40, width: 50, height: 50, borderRadius: '50%', background: C.amber, boxShadow: '0 0 24px rgba(244,185,90,0.6)'}} />
            </div>
          </Layer>
          <Layer d={1.3}>
            <Motes t={t} n={14} seed={61} color="140,195,203" />
          </Layer>
          <KW t={t} a={1.3} text={'2. PRACTICE\nLATIHAN TERARAH'} y={170} size={72} color={C.tealLite} b={7.6} />
          <KW t={t} a={14.8} text={'2. PRACTICE\nLATIHAN TERARAH'} y={170} size={72} color={C.tealLite} />
        </>
      );
    }}
  </Shell>
);
