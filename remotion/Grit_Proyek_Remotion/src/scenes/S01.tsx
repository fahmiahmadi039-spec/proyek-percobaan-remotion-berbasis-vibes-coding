import React from 'react';
import {Bg, C, Fog, Glow, Beam, KW, Layer, Motes, Phone, Raka, Shell, W, H, ease, easeOut, lerp, loop, rnd, seg} from '../lib';

export const DUR1 = 16;
const NARR =
  'Pernah merasa tertinggal karena orang lain tampak lebih berbakat? Saat melihat hasil mereka, kita sering lupa bahwa kita tidak menyaksikan seluruh proses di baliknya.';

const grads = [
  ['#4f8a94', '#12303a'],
  ['#f4b95a', '#a8742a'],
  ['#8cc3cb', '#1d3150'],
  ['#f4f1ea', '#8a8372'],
  ['#4f8a94', '#f4b95a'],
  ['#1d3150', '#8cc3cb'],
];

const Card: React.FC<{i: number; y: number}> = ({i, y}) => (
  <div style={{position: 'absolute', left: 14, top: y, width: 312, height: 210, borderRadius: 22, background: `linear-gradient(135deg, ${grads[i % 6][0]}, ${grads[i % 6][1]})`, boxShadow: '0 10px 30px rgba(0,0,0,0.4)'}}>
    <div style={{position: 'absolute', left: 120, top: 70, width: 0, height: 0, borderLeft: '44px solid rgba(255,255,255,0.85)', borderTop: '35px solid transparent', borderBottom: '35px solid transparent'}} />
    <div style={{position: 'absolute', left: 18, bottom: 16, width: 140, height: 10, borderRadius: 7, background: 'rgba(255,255,255,0.55)'}} />
    <div style={{position: 'absolute', left: 18, bottom: 34, width: 86, height: 8, borderRadius: 5, background: 'rgba(255,255,255,0.35)'}} />
  </div>
);

export const S01: React.FC = () => (
  <Shell
    dur={DUR1}
    narr={NARR}
    a={1.2}
    intro={{kind: 'fade', len: 0.7}}
    outro={{kind: 'rect', cx: 575, cy: 940}}
    cam={[
      [0, 0, 20, 1.0],
      [3.0, 0, -10, 1.08],
      [5.6, 0, 0, 1.0],
      [5.7, 0, 0, 1.0],
      [7.5, 0, 0, 1.0],
      [14.8, 100, 0, 1.35],
    ]}
  >
    {(t) => {
      const A = t < 5.65;
      const rack = ease(seg(t, 3.0, 4.8));
      const phoneBlur = rack * 12;
      const scroll = t * 150;
      const pingO = ease(seg(t, 2.0, 2.3)) * (1 - ease(seg(t, 3.0, 3.3)));
      return (
        <>
          <Layer d={0.3}>
            <Bg c1="#0b1b38" c2="#05060b" />
            {/* window bokeh */}
            <div style={{position: 'absolute', left: -40, top: 300, width: 420, height: 760, background: 'linear-gradient(180deg,#0f2447,#091428)', borderRadius: 8, opacity: 0.9}} />
            {Array.from({length: 18}).map((_, i) => (
              <div key={i} style={{position: 'absolute', left: -20 + rnd(i) * 380, top: 340 + rnd(i + 5) * 640, width: 18 + rnd(i + 2) * 30, height: 18 + rnd(i + 2) * 30, borderRadius: '50%', background: i % 3 ? 'rgba(244,185,90,0.45)' : 'rgba(140,195,203,0.4)', opacity: 0.6 + 0.4 * loop(t, 4 + rnd(i) * 2, i)}} />
            ))}
          </Layer>
          <Layer d={0.5}>
            <Fog t={t} y={1200} opacity={0.1} />
          </Layer>

          {A ? (
            <>
              {/* Raka revealed by rack focus */}
              <Layer d={0.9} blur={(1 - rack) * 14}>
                <Glow x={540} y={1000} r={600} color="140,195,203" opacity={0.22 * rack} />
                <Raka x={540} y={1330} s={1.3} brow={-0.7} mouth={-0.5} look={0.2} blinkT={t} rim={C.tealLite} rimSide="r" light={0} />
              </Layer>
              {/* phone in foreground */}
              <Layer d={1.5} blur={phoneBlur}>
                <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `translate(${rack * 330}px, ${rack * 420}px) scale(${lerp(1.0, 0.62, rack)})`, transformOrigin: '540px 930px'}}>
                  <Phone x={540} y={930} w={380}>
                    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
                      <div style={{position: 'absolute', left: 0, top: -(scroll % 660) , width: '100%'}}>
                        {Array.from({length: 7}).map((_, i) => (
                          <Card key={i} i={i} y={i * 226 + 14} />
                        ))}
                      </div>
                      <div style={{position: 'absolute', left: 20, top: 20 - (1 - pingO) * 100, width: 300, height: 60, borderRadius: 20, background: 'rgba(244,241,234,0.94)', opacity: pingO}}>
                        <div style={{position: 'absolute', left: 20, top: 22, width: 34, height: 34, borderRadius: '50%', background: C.amber}} />
                        <div style={{position: 'absolute', left: 72, top: 24, width: 250, height: 12, borderRadius: 6, background: '#1d3150'}} />
                        <div style={{position: 'absolute', left: 72, top: 46, width: 170, height: 10, borderRadius: 5, background: '#8a93a6'}} />
                      </div>
                    </div>
                  </Phone>
                </div>
              </Layer>
              <Layer d={1.0}>
                <Motes t={t} n={22} seed={3} color="140,195,203" />
              </Layer>
            </>
          ) : (
            <>
              {/* desk scene */}
              <Layer d={0.6}>
                <Beam x={180} y={620} angle={20} spread={26} len={1500} color="244,185,90" opacity={0.12} />
              </Layer>
              <Layer d={0.85}>
                <Raka x={200} y={1330} s={0.95} brow={-0.4} mouth={-0.35} look={0.9} blinkT={t} rim={C.amber} rimSide="r" light={0.6} />
                <div style={{position: 'absolute', left: -100, top: 1180, width: W + 200, height: 900, background: 'linear-gradient(180deg,#1f2a42,#0b101c)'}} />
                <div style={{position: 'absolute', left: -100, top: 1176, width: W + 200, height: 5, background: C.amberDim, opacity: 0.7}} />
              </Layer>
              <Layer d={1.0}>
                <div style={{position: 'absolute', left: 330, top: 740, width: 640, height: 410, borderRadius: 18, background: '#05070d', border: '5px solid #2a3550', boxShadow: '0 0 140px rgba(140,195,203,0.35)'}}>
                  <div style={{position: 'absolute', inset: 14, borderRadius: 8, background: '#0a1426', overflow: 'hidden'}}>
                    <div style={{position: 'absolute', left: 18, top: 16, width: 200, height: 12, borderRadius: 6, background: '#8a93a6'}} />
                    {[0, 1, 2].map((r) => (
                      <div key={r} style={{position: 'absolute', left: 18, top: 70 + r * 78, width: 560, height: 56, borderRadius: 10, background: 'rgba(255,255,255,0.05)'}}>
                        {[0, 1, 2, 3].map((k) => {
                          const done = (r * 4 + k) % 3 !== 2;
                          const w2 = 70 + ((r * 7 + k * 13) % 4) * 36;
                          return <div key={k} style={{position: 'absolute', left: 14 + k * 130, top: 10, width: w2, height: 36, borderRadius: 8, background: done ? (k % 2 ? C.teal : C.amber) : 'transparent', border: done ? 'none' : `3px dashed ${C.tealLite}`, opacity: done ? 0.9 : 0.6}} />;
                        })}
                      </div>
                    ))}
                    <div style={{position: 'absolute', left: 18, top: 320, width: 14, height: 36, background: C.cream, opacity: loop(t, 1.0) > 0 ? 1 : 0.1}} />
                    <div style={{position: 'absolute', right: 22, top: 300, width: 60, height: 60, borderRadius: '50%', border: `6px solid ${C.teal}`, borderTopColor: C.amber, transform: `rotate(${t * 140}deg)`}} />
                  </div>
                </div>
                <div style={{position: 'absolute', left: 280, top: 1150, width: 740, height: 26, borderRadius: 10, background: '#2a3550'}} />
              </Layer>
              <Layer d={1.2}>
                <Motes t={t} n={16} seed={8} />
              </Layer>
            </>
          )}
          <KW t={t} a={0.45} text={'KITA HANYA MELIHAT\nHASILNYA'} y={200} size={86} b={5.0} />
        </>
      );
    }}
  </Shell>
);
