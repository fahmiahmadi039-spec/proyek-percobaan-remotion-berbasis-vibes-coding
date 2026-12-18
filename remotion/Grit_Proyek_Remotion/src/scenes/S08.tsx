import React from 'react';
import {Bg, Beam, C, Fog, Glow, KW, Layer, Motes, Raka, Shell, W, H, ease, easeOut, lerp, loop, rnd, seg} from '../lib';

export const DUR8 = 22;
const NARR =
  'Keempat, hope. Saat gagal, jangan buru-buru menyimpulkan bahwa kamu memang tidak bisa. Anggap hasil hari ini sebagai informasi. Ubah strategi, minta bantuan, lalu coba lagi dengan cara yang lebih baik. Harapan bertumpu pada kemungkinan untuk berkembang.';

export const S08: React.FC = () => (
  <Shell
    dur={DUR8}
    narr={NARR}
    a={1.0}
    intro={{kind: 'bloom', cx: 540, cy: 700}}
    outro={{kind: 'window', cx: 200}}
    cam={[
      [0, 0, 0, 1.0],
      [5.0, 0, 0, 1.0],
      [11.0, -80, 40, 1.28],
      [13.0, -80, 40, 1.28],
      [19.0, 0, -140, 1.05],
    ]}
  >
    {(t) => {
      const warm = ease(seg(t, 13.0, 17.0));
      const better = ease(seg(t, 14.5, 19.0));
      const note = ease(seg(t, 5.6, 6.4));
      const cross = ease(seg(t, 11.6, 12.2));
      const nb = ease(seg(t, 12.4, 13.2));
      const bars = [0.55, 0.3, 0.7, 0.25, 0.48, 0.35];
      const bars2 = [0.4, 0.52, 0.66, 0.78, 0.86, 0.95];
      return (
        <>
          <Layer d={0.25}>
            <Bg c1={warm > 0.5 ? '#1c2a44' : '#0b1220'} c2="#05070e" />
            <Glow x={200} y={560} r={900} color="255,200,130" opacity={0.08 + warm * 0.4} />
            <div style={{position: 'absolute', left: 40, top: 280, width: 330, height: 620, borderRadius: 10, background: `linear-gradient(180deg, rgba(255,214,150,${0.12 + warm * 0.7}), rgba(60,80,120,0.25))`}} />
          </Layer>
          <Layer d={0.5}>
            <Beam x={200} y={380} angle={28} spread={30} len={1800} color="255,214,150" opacity={0.05 + warm * 0.26} />
            <Fog t={t} y={1000} opacity={0.08} />
          </Layer>
          <Layer d={0.85}>
            <Raka x={850} y={1330} s={0.95} look={-0.9} brow={t < 5 ? -0.6 : lerp(-0.6, 0.4, warm)} mouth={lerp(-0.5, 0.4, warm)} blinkT={t} rim={warm > 0.3 ? C.amber : C.tealLite} rimSide="l" light={warm} />
            <div style={{position: 'absolute', left: -100, top: 1180, width: W + 200, height: 900, background: 'linear-gradient(180deg,#1f2a42,#0b101c)'}} />
            <div style={{position: 'absolute', left: -100, top: 1176, width: W + 200, height: 5, background: C.amberDim, opacity: 0.7}} />
          </Layer>
          <Layer d={1.0}>
            <div style={{position: 'absolute', left: 90, top: 700, width: 640, height: 450, borderRadius: 18, background: '#05070d', border: '5px solid #2a3550', boxShadow: '0 0 140px rgba(140,195,203,0.3)'}}>
              <div style={{position: 'absolute', inset: 14, borderRadius: 8, background: '#0a1426', overflow: 'hidden'}}>
                <div style={{position: 'absolute', left: 24, top: 18, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 20, letterSpacing: 3, color: C.tealLite}}>{better > 0.5 ? 'PERCOBAAN 2' : 'PERCOBAAN 1'}</div>
                <svg width={600} height={400} style={{position: 'absolute', left: 0, top: 0}}>
                  {bars.map((b, i) => {
                    const h = lerp(b, bars2[i], better) * 300;
                    const appear = ease(seg(t, 1.4 + i * 0.3, 2.2 + i * 0.3));
                    return <rect key={i} x={40 + i * 90} y={360 - h * appear} width={60} height={h * appear} rx={8} fill={better > 0.5 ? C.amber : C.teal} opacity={0.9} />;
                  })}
                </svg>
                {t < 11 && <div style={{position: 'absolute', right: 26, top: 16, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 40, color: C.cream, opacity: 0.8}}>?</div>}
              </div>
            </div>
            <div style={{position: 'absolute', left: 40, top: 1150, width: 740, height: 26, borderRadius: 10, background: '#2a3550'}} />
            {/* feedback note + strategy change */}
            <div style={{position: 'absolute', left: 520, top: 590, width: 360, padding: '18px 22px', borderRadius: 8, background: '#f4d97a', transform: 'rotate(3deg)', opacity: note, boxShadow: '0 14px 28px rgba(0,0,0,0.5)', fontFamily: 'Montserrat', fontWeight: 600, fontSize: 26, color: '#2a2210', lineHeight: 1.3}}>
              Umpan balik: urutan penjelasan membingungkan.
              <div style={{marginTop: 12, position: 'relative', display: 'inline-block'}}>
                Cara A: langsung ke detail
                <div style={{position: 'absolute', left: -4, top: 14, width: `${cross * 105}%`, height: 5, background: '#c0462d'}} />
              </div>
              <div style={{marginTop: 8, opacity: nb, color: '#134a2c'}}>Cara B: mulai dari gambaran besar →</div>
            </div>
          </Layer>
          <Layer d={1.3}>
            <Motes t={t} n={16} seed={81} color={warm > 0.3 ? '255,220,160' : '140,195,203'} />
          </Layer>
          <KW t={t} a={1.4} text={'4. HOPE\nHARAPAN UNTUK BERTUMBUH'} y={170} size={64} color={C.tealLite} />
        </>
      );
    }}
  </Shell>
);
