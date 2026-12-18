import React from 'react';
import {Bg, Beam, C, Fog, Glow, KW, Layer, Motes, Shell, W, H, ease, easeOut, lerp, loop, rnd, seg} from '../lib';

export const DUR4 = 20;
const NARR =
  'Bakat tetap punya peran. Namun bakat bukan akhir cerita. Kemampuan berkembang ketika kita mengerahkan usaha; dan kemampuan itu menjadi hasil nyata ketika usaha terus dilanjutkan. Usaha bukan pengganti bakat, tetapi penggerak perkembangan.';

type P = [number, number];
// artwork: mountain, flag, sun, path (local coords inside 620x520 paper)
const strokes: P[][] = [
  [[40, 440], [170, 260], [250, 340], [360, 150], [520, 440], [40, 440]],
  [[360, 150], [360, 70]],
  [[360, 70], [440, 95], [360, 118]],
  [[430, 190], [450, 160], [490, 150], [525, 170], [540, 205]],
  [[120, 480], [300, 460], [520, 480]],
];
const len = (s: P[]) => s.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0);
const lens = strokes.map(len);
const total = lens.reduce((a, b) => a + b, 0);

const partial = (jit: number, seed: number, prog: number) => {
  let rem = prog * total;
  const out: {pts: P[]; tip: P | null}[] = [];
  let tip: P = strokes[0][0];
  strokes.forEach((s, si) => {
    if (rem <= 0) return;
    const pts: P[] = [];
    let acc = 0;
    for (let i = 0; i < s.length; i++) {
      const j: P = [(rnd(si * 9 + i + seed) - 0.5) * jit, (rnd(si * 9 + i + seed + 50) - 0.5) * jit];
      const cur: P = [s[i][0] + j[0], s[i][1] + j[1]];
      if (i === 0) {
        pts.push(cur);
        continue;
      }
      const d = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
      if (rem >= d) {
        pts.push(cur);
        rem -= d;
        acc += d;
      } else {
        const f = rem / d;
        const pr = pts[pts.length - 1];
        pts.push([lerp(pr[0], cur[0], f), lerp(pr[1], cur[1], f)]);
        rem = 0;
        break;
      }
    }
    tip = pts[pts.length - 1];
    out.push({pts, tip});
  });
  return {out, tip};
};

const Chip: React.FC<{x: number; y: number; w: number; text: string; color: string; o: number; dark?: boolean}> = ({x, y, w, text, color, o, dark}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: 76, borderRadius: 18, background: color, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 25, letterSpacing: 1.5, color: dark ? C.navy : C.cream, transform: `translateY(${(1 - o) * 14}px)`}}>
    {text}
  </div>
);

export const S04: React.FC = () => (
  <Shell
    dur={DUR4}
    narr={NARR}
    a={1.0}
    intro={{kind: 'graph'}}
    outro={{kind: 'whip'}}
    cam={[
      [0, -70, 30, 1.12],
      [10, 40, 10, 1.12],
      [19, 70, 0, 1.18],
    ]}
  >
    {(t) => {
      const p1 = easeOut(seg(t, 1.6, 6.0));
      const p2 = easeOut(seg(t, 6.6, 11.6));
      const p3 = easeOut(seg(t, 12.2, 16.8));
      const stage = t < 6.3 ? 1 : t < 12.0 ? 2 : 3;
      const prog = stage === 1 ? p1 : stage === 2 ? p2 : p3;
      const seed = stage * 37;
      const jit = stage === 1 ? 14 : stage === 2 ? 4 : 0;
      const dr = partial(jit, seed, prog);
      const dr1 = partial(14, 37, p1);
      const dr2 = partial(4, 74, p2);
      const o1 = stage === 1 ? 0.95 : stage === 2 ? 0.28 : 0.1;
      const o2 = stage === 2 ? 0.95 : stage === 3 ? 0.3 : 0;
      const fill = ease(seg(t, 15.2, 17.4));
      const tip = dr.tip as P;
      const px = 130 + tip[0];
      const py = 480 + tip[1];
      const drawing = t > 1.6 && t < 17.2;
      const poly = (pts: P[]) => pts.map((p) => p.join(',')).join(' ');
      return (
        <>
          <Layer d={0.3}>
            <Bg c1="#2a1c14" c2="#0b0a10" angle={150} />
            <Glow x={880} y={300} r={700} color="255,190,110" opacity={0.28} />
          </Layer>
          <Layer d={0.5}>
            <Beam x={940} y={180} angle={120} spread={34} len={1500} color="255,200,130" opacity={0.2} />
            <Fog t={t} color="255,200,140" opacity={0.08} y={900} />
          </Layer>
          <Layer d={1.0}>
            <div style={{position: 'absolute', left: 130, top: 480, width: 820, height: 640, borderRadius: 14, background: '#f1ebdd', boxShadow: '0 40px 80px rgba(0,0,0,0.6)', transform: 'rotate(-1.5deg)'}} />
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
              <g transform="translate(200 540)">
                {/* stage 3 fills */}
                <polygon points="40,440 170,260 250,340 360,150 520,440" fill={C.teal} opacity={fill * 0.9} />
                <circle cx={490} cy={185} r={42} fill={C.amber} opacity={fill} />
                <polygon points="360,70 440,95 360,118" fill={C.amber} opacity={fill} />
                {/* stage 1 rough */}
                {dr1.out.map((s, i) => (
                  <polyline key={'a' + i} points={poly(s.pts)} fill="none" stroke="#6a6f7d" strokeWidth={3} opacity={o1} strokeLinecap="round" strokeLinejoin="round" />
                ))}
                {dr1.out.map((s, i) => (
                  <polyline key={'a2' + i} points={poly(s.pts.map((p) => [p[0] + 5, p[1] - 4] as P))} fill="none" stroke="#8b90a0" strokeWidth={2} opacity={o1 * 0.8} />
                ))}
                {dr2.out.map((s, i) => (
                  <polyline key={'b' + i} points={poly(s.pts)} fill="none" stroke="#1d3150" strokeWidth={4} opacity={o2} strokeLinecap="round" strokeLinejoin="round" />
                ))}
                {stage === 3 &&
                  dr.out.map((s, i) => (
                    <polyline key={'c' + i} points={poly(s.pts)} fill="none" stroke="#0b1424" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
                  ))}
              </g>
              {/* pencil + hand */}
              {drawing && (
                <g>
                  <path d={`M${px + 120} ${py - 150} C ${px + 260} ${py - 230}, ${px + 460} ${py - 270}, ${px + 760} ${py - 280}`} stroke={C.skinDark} strokeWidth={92} strokeLinecap="round" fill="none" />
                  <g transform={`translate(${px} ${py}) rotate(-52)`}>
                    <polygon points="0,0 -8,-26 8,-26" fill="#e9c9a0" />
                    <polygon points="0,0 -3,-9 3,-9" fill="#222" />
                    <rect x={-8} y={-250} width={16} height={224} fill={C.amber} />
                    <rect x={-8} y={-250} width={16} height={22} fill="#c0462d" />
                  </g>
                  <ellipse cx={px + 118} cy={py - 148} rx={74} ry={58} fill={C.skin} transform={`rotate(-30 ${px + 118} ${py - 148})`} />
                  <ellipse cx={px + 70} cy={py - 112} rx={26} ry={18} fill={C.skinDark} transform={`rotate(-40 ${px + 70} ${py - 112})`} />
                </g>
              )}
            </svg>
          </Layer>
          {/* diagram chips */}
          <Layer d={1.0}>
            <Chip x={90} y={1160} w={250} text="BAKAT + USAHA" color={C.teal} o={ease(seg(t, 5.0, 5.7))} />
            <div style={{position: 'absolute', left: 350, top: 1176, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 40, color: C.amber, opacity: ease(seg(t, 5.4, 6.0))}}>→</div>
            <Chip x={410} y={1160} w={300} text="KETERAMPILAN" color={C.amber} o={ease(seg(t, 5.8, 6.5))} dark />
            <Chip x={90} y={1262} w={300} text="KETERAMPILAN + USAHA" color={C.navy3} o={ease(seg(t, 11.0, 11.7))} />
            <div style={{position: 'absolute', left: 400, top: 1278, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 40, color: C.amber, opacity: ease(seg(t, 11.4, 12.0))}}>→</div>
            <Chip x={460} y={1262} w={260} text="PENCAPAIAN" color={C.amber} o={ease(seg(t, 11.8, 12.5))} dark />
          </Layer>
          <Layer d={1.3}>
            <Motes t={t} n={18} seed={44} color="255,210,150" />
          </Layer>
          <KW t={t} a={1.8} text={'USAHA MENGGERAKKAN\nPERKEMBANGAN'} y={200} size={54} track={5} w={1000} b={17.5} />
        </>
      );
    }}
  </Shell>
);
