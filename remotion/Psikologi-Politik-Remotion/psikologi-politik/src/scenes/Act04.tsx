import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ACTS, cuesOf} from '../script';
import {Backdrop, BigText, Camera, C, FONT, Flash, Layer, Particles, Person, Subs, ease, easeIn, easeOut, loop, mix, rnd, useT, whipStyle} from '../lib';

const A = ACTS[3];
const cues = cuesOf(A);
const DUR = A.end - A.start;

type Info = {side: 'L' | 'R'; y: number; label: string; pro: boolean};
const INFOS: Info[] = [
  {side: 'L', y: 480, label: 'SEJALAN', pro: true},
  {side: 'L', y: 740, label: 'MENDUKUNG', pro: true},
  {side: 'L', y: 1000, label: 'SESUAI', pro: true},
  {side: 'L', y: 1260, label: 'MEYAKINKAN', pro: true},
  {side: 'R', y: 480, label: 'BERLAWANAN', pro: false},
  {side: 'R', y: 740, label: 'BANTAHAN', pro: false},
  {side: 'R', y: 1000, label: 'KRITIK', pro: false},
  {side: 'R', y: 1260, label: 'DATA LAIN', pro: false},
];

export const Act04: React.FC = () => {
  const t = useT();
  const c = cues;
  // "klimaks": gerak melambat hampir berhenti dari kata "kebenaran" sampai "Padahal"
  const fs = c[4].start + (c[4].end - c[4].start) * 0.55;
  const fe = c[5].start;
  const mt = t < fs ? t : t < fe ? fs + (t - fs) * 0.03 : fs + (fe - fs) * 0.03 + (t - fe);
  const impactAt = c[5].end;
  const dtI = t - impactAt;
  const shake = dtI > 0 && dtI < 0.7 ? Math.sin(dtI * 50) * 12 * Math.exp(-dtI * 6) : 0;

  const proIn = ease(t, c[2].start, c[2].start + 1.4, 0, 1, easeOut);
  const conIn = ease(t, c[3].start - 0.2, c[3].start + 1.4, 0, 1, easeOut);
  const scan = ((mt - c[3].start) * 0.5) % 1;
  const scanOn = ease(t, c[3].start, c[3].start + 0.6) * (1 - ease(t, fs, fs + 0.8));
  const swap = ease(t, c[5].start + (c[5].end - c[5].start) * 0.5, c[5].start + (c[5].end - c[5].start) * 0.5 + 0.9);
  const post = ease(t, impactAt, impactAt + 1.2); // sesudah impact: kartu kontra tampak "diperiksa", pro tampak lebih terang

  const wpIn = 1 - ease(t, 0, 0.9, 0, 1, easeOut);
  // objek wipe keluar: siluet karakter membesar menutup layar
  const grow = ease(t, DUR - 1.4, DUR, 0, 1, easeIn);
  const personScale = mix(1, 7.5, grow);

  const cam = {x: 0, y: shake, s: ease(t, 0, DUR, 1.0, 1.06, (x) => x)};

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={whipStyle(wpIn, 1)}>
        <Camera cam={cam}>
          <Layer d={0.3}>
            <Backdrop top="#12080a" bottom={C.bg0} t={mt} fog="rgba(255,138,61,0.07)" />
          </Layer>
          <Layer d={0.7}>
            {INFOS.map((n, i) => {
              const pro = n.pro;
              const k = pro ? proIn : conIn;
              const x = n.side === 'L' ? 190 : 890;
              const slide = (1 - k) * (n.side === 'L' ? -300 : 300);
              const col = pro ? C.warm : C.cool;
              const bright = pro ? 0.8 + 0.2 * post : 0.55;
              const bob = loop(mt, 5 + i * 0.3, rnd(i)) * 8;
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: x - 150 + slide,
                    top: n.y - 90 + bob,
                    width: 300,
                    height: 180,
                    boxSizing: 'border-box',
                    borderRadius: 14,
                    padding: 16,
                    background: 'rgba(14,18,30,0.88)',
                    border: `${pro ? 3 : 2}px solid ${col}`,
                    boxShadow: pro ? `0 0 ${30 + 14 * post}px ${col}66` : 'none',
                    opacity: k * bright,
                  }}
                >
                  <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: col}}>{pro ? '✓ ' : '✕ '}{n.label}</div>
                  <div style={{height: 8, borderRadius: 4, background: 'rgba(244,241,234,0.25)', marginTop: 18, width: '88%'}} />
                  <div style={{height: 8, borderRadius: 4, background: 'rgba(244,241,234,0.16)', marginTop: 10, width: '64%'}} />
                  <div style={{height: 8, borderRadius: 4, background: 'rgba(244,241,234,0.12)', marginTop: 10, width: '76%'}} />
                  {/* pemindaian ketat pada informasi yang berlawanan */}
                  {!pro && scanOn > 0 && (
                    <div
                      style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        top: scan * 180,
                        height: 3,
                        background: C.cyan,
                        boxShadow: `0 0 14px ${C.cyan}`,
                        opacity: scanOn,
                      }}
                    />
                  )}
                </div>
              );
            })}
          </Layer>
          <Layer d={1.0}>
            <div style={{position: 'absolute', inset: 0, transform: `scale(${personScale})`, transformOrigin: '540px 1000px'}}>
              <Person x={540} y={1330} h={760} rim={swap > 0.5 ? C.warm : C.cyan} side="both" glow={0.9} />
            </div>
          </Layer>
          <Layer d={1.4}>
            <Particles t={mt} n={16} seed={31} />
          </Layer>
        </Camera>
      </AbsoluteFill>
      {/* dua pertanyaan: berubah di kata "mencari ... pembenaran" */}
      <BigText
        t={t}
        start={c[4].start + 0.3}
        end={c[5].start + (c[5].end - c[5].start) * 0.55 + 0.4}
        y={215}
        size={72}
        lines={[{text: 'SEEKING', color: C.cyan}, {text: 'TRUTH?', color: C.cyan}]}
      />
      <BigText
        t={t}
        start={c[5].start + (c[5].end - c[5].start) * 0.5}
        end={c[6].end}
        y={215}
        size={72}
        lines={[{text: 'OR SEEKING', color: C.warm, at: c[5].start + (c[5].end - c[5].start) * 0.5}, {text: 'CONFIRMATION?', color: C.warm, at: c[5].start + (c[5].end - c[5].start) * 0.5 + 0.4}]}
      />
      <Subs cues={cues} t={t} />
      <Flash t={t} at={impactAt} dur={0.4} max={0.55} />
      {/* karakter membesar menutup layar -> Act 05 */}
      <AbsoluteFill style={{background: C.sil, opacity: ease(t, DUR - 0.5, DUR, 0, 1)}} />
    </AbsoluteFill>
  );
};
