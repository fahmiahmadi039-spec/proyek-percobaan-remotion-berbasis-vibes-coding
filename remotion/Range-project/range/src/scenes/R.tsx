import React from 'react';
import {CameraRig, GRADE, H, Layer, Shot, Stage, W, clamp, easeIO, easeOut, hash, kf, lerp, mixGrade, ramp, rgba, seg, useT, vnoise, loop} from '../lib/core';
import {Backdrop, Glow, SVG, Sun} from '../lib/art';
import {Bokeh, Dust, Flare, Fog, LightLeak, Shafts} from '../lib/fx';
import {Walker} from '../lib/people';
import {KeyText, Subs} from '../lib/text';
import {FlashAt, narrCues} from './common';
import {Board, Draw, Hall, Label, Net, Svg} from './kit';
import {CONCEPTS, REF} from '../story';

const AMB = '#f0b45a';
const TEAL = '#7fd0e8';
const CREAM = '#f4f1ea';

/* ════════════ 01 — THE SPECIALIZATION PARADOX ════════════ */
const C1 = narrCues('s01');
export const Scene01: React.FC = () => {
  const t = useT();
  const pa = ramp(t, 0, 11.2);
  const pb = ramp(t, 11.5, 17.5);
  return (
    <>
      <Stage grade={mixGrade(GRADE.cool, GRADE.desat, ramp(t, 8, 22))} vig={0.45} ca={0.6}>
        <Shot a={0} b={11.4} fo={0.8}>
          <CameraRig cam={{z: kf(t, [[0, 1], [11.4, 1.42]]), y: kf(t, [[0, 0], [11.4, 40]]), focus: 1, ap: 3}} hand={0.25}>
            <Layer d={0.3}>
              <Backdrop stops={[[0, '#05080c'], [100, '#0b121a']]} />
              <Hall vy={780} doors={8} shift={pa * 2.2} />
              <Glow x={540} y={790} r={460} color="rgba(255,205,140,.75)" ry={380} />
            </Layer>
            <Layer d={0.7}>
              <Fog color="#9db8c8" opacity={0.16} y={850} h={600} speed={6} />
            </Layer>
            <Layer d={1}>
              <Walker who="extra" view="back" x={540} y={lerp(1330, 1070, pa)} h={lerp(460, 250, pa)} ph={t * 5.2} color="#05070b" rim="#ffd6a0" rimAmt={0.9} />
            </Layer>
            <Layer d={1.5}>
              <Dust n={46} size={3} speed={8} opacity={0.5} color="#d8e6f0" seed={4} blur={0.5} />
            </Layer>
          </CameraRig>
        </Shot>
        <Shot a={10.8} b={25} fi={0.9}>
          <CameraRig cam={{z: kf(t, [[10.8, 1.0], [25, 1.2]]), y: kf(t, [[10.8, 0], [25, 60]]), focus: 1, ap: 2}} hand={0.2}>
            <Layer d={0.2}>
              <Backdrop stops={[[0, '#070b11'], [50, '#1a2330'], [100, '#07090d']]} />
              <Glow x={540} y={720} r={520} color="rgba(255,200,130,.6)" ry={420} />
            </Layer>
            <Layer d={0.8}>
              <Svg>
                {Array.from({length: 9}).map((_, i) => {
                  const x0 = -80 + i * 150;
                  const d = `M${x0} 1700 C${x0} 1250, ${540 + (x0 - 540) * 0.3} 1000, 540 740`;
                  const hue = ['#6fa8c8', '#9cc4d8', '#c99a5a', '#7aa0b0', '#e0953a'][i % 5];
                  return <Draw key={i} d={d} p={ramp(pb, i * 0.04, 0.75 + i * 0.02)} color={i === 4 ? AMB : hue} w={i === 4 ? 14 : 6} glow={i === 4 ? '#ffb25a' : undefined} op={i === 4 ? 1 : 0.7 * (1 - ramp(t, 17, 20) * 0.65)} />;
                })}
              </Svg>
              <Glow x={540} y={740} r={ramp(t, 17, 20) * 260 + 80} color="rgba(255,226,170,.9)" opacity={0.8} />
            </Layer>
            <Layer d={1}>
              <Walker who="extra" view="back" x={540} y={lerp(1560, 1020, ramp(t, 11.5, 24))} h={lerp(480, 260, ramp(t, 11.5, 24))} ph={t * 5.0} color="#05070b" rim="#ffd6a0" rimAmt={0.85} />
            </Layer>
            <Layer d={1.4}>
              <Fog color="#a9bccb" opacity={0.12} y={1300} h={500} speed={5} />
              <Dust n={36} size={3} speed={8} opacity={0.5} color="#ffe0b0" seed={9} />
            </Layer>
          </CameraRig>
        </Shot>
        <Flare x={540} y={740} color="#ffd9a0" size={160} streak={6} intensity={ramp(t, 16, 20) * 0.9} ghosts={false} />
      </Stage>
      <KeyText lines={['RANGE']} t0={0.5} t1={3.6} y={520} size={158} track={26} />
      <Label text={'WHY GENERALISTS TRIUMPH\nIN A SPECIALIZED WORLD'} x={540} y={760} size={32} track={9} w={960} a={ramp(t, 1.8, 2.8) * (1 - ramp(t, 3.0, 3.6))} color="#f0c98a" weight={700} />
      <KeyText lines={['SATU JALUR?']} t0={19.2} t1={24.6} y={380} size={92} track={14} />
      <Subs cues={C1} />
    </>
  );
};

/* ════════════ 02 — TWO DIFFERENT PATHS ════════════ */
const C2 = narrCues('s02');
const wind = (p: number): [number, number] => [810 + 150 * Math.sin(p * 10) * (1 - p * 0.6), lerp(1330, 640, p)];
const windD = (() => {
  let d = '';
  for (let i = 0; i <= 70; i++) {
    const [x, y] = wind(i / 70);
    d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  }
  return d;
})();

const Icon: React.FC<{k: number; x: number; y: number; s: number}> = ({k, x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={34} fill="rgba(10,14,20,.7)" stroke={AMB} strokeWidth={3} />
    {k === 0 && (
      <>
        <circle r={22} fill="#d9782d" />
        <path d="M-22 0H22M0-22V22M-15-16C-4-6-4 6-15 16M15-16C4-6 4 6 15 16" stroke="#2a1608" strokeWidth={2.5} fill="none" />
      </>
    )}
    {k === 1 && (
      <>
        <circle r={22} fill="#eef0f2" />
        <path d="M0-9L9-3L5 8H-5L-9-3Z" fill="#161a20" />
        <path d="M0-9V-22M9-3L21-8M5 8L12 19M-5 8L-12 19M-9-3L-21-8" stroke="#161a20" strokeWidth={2} />
      </>
    )}
    {k === 2 && (
      <>
        <path d="M-18 16L18-16M-8 20L28-12" stroke="#8fd0f0" strokeWidth={5} strokeLinecap="round" />
        <path d="M-20-18L-6-6M18-18L4-6" stroke="#f4f1ea" strokeWidth={3} strokeLinecap="round" />
      </>
    )}
    {k === 3 && <path d="M-24 6Q-16-6-8 6T8 6T24 6M-24 -8Q-16-20-8-8T8-8T24-8" stroke="#7fd0e8" strokeWidth={4} fill="none" strokeLinecap="round" />}
    {k === 4 && (
      <>
        <ellipse cx={0} cy={-6} rx={15} ry={19} fill="none" stroke="#e8f06a" strokeWidth={4} />
        <path d="M0 12V30" stroke="#e8f06a" strokeWidth={5} strokeLinecap="round" />
        <circle cx={14} cy={-18} r={6} fill="#d8e84a" />
      </>
    )}
  </g>
);

export const Scene02: React.FC = () => {
  const t = useT();
  const pl = ramp(t, 4.6, 10.0);
  const pr = ramp(t, 7.6, 14.6);
  const merge = ramp(t, 15.5, 18);
  const [rx, ry] = wind(pr);
  const lx = 270;
  return (
    <>
      <Stage grade={GRADE.golden} vig={0.4} ca={0.5}>
        <CameraRig cam={{x: kf(t, [[0, 0], [5, -70], [10, 70], [17, 0]]), z: kf(t, [[0, 1.08], [22, 0.98]]), focus: 1, ap: 2}} hand={0.2}>
          <Layer d={0.1}>
            <Backdrop stops={[[0, '#141a26'], [34, '#8a5a3c'], [52, '#f0c27a'], [100, '#10100d']]} />
            <div style={{position: 'absolute', left: -500, top: -500, width: 1040, height: 2900, background: 'linear-gradient(90deg, rgba(40,60,90,.25), transparent)'}} />
            <div style={{position: 'absolute', left: 540, top: -500, width: 1040, height: 2900, background: 'linear-gradient(270deg, rgba(60,30,10,.25), transparent)'}} />
            <Sun x={540} y={640} r={110} halo="#ffb25a" />
          </Layer>
          <Layer d={0.35}>
            <Svg>
              <path d="M-100 800 L270 520 L420 640 L540 700 L690 640 L810 520 L1180 800 L1180 1500 L-100 1500Z" fill="#171a1f" />
              <path d="M-100 1000 L180 800 L360 920 L540 960 L720 920 L900 800 L1180 1000 L1180 1500 L-100 1500Z" fill="#0f1217" />
            </Svg>
            <Fog color="#f2c68a" opacity={0.3} y={880} h={360} speed={5} />
          </Layer>
          <Layer d={0.8}>
            <Svg>
              <polygon points="205,1360 255,600 285,600 335,1360" fill="rgba(255,214,150,.07)" />
              <Draw d={`M${lx} 1340 L${lx} 600`} p={pl} color={AMB} w={9} glow="#ffb25a" />
              <Draw d={windD} p={pr} color={TEAL} w={9} glow="#8fe3ff" />
              <rect x={538} y={560} width={4} height={900} fill="rgba(255,236,200,.25)" />
              {/* tiang bendera golf & raket di puncak */}
              <g opacity={ramp(t, 9, 10.5)}>
                <path d="M270 600V500" stroke="#f4f1ea" strokeWidth={4} />
                <path d="M270 500L330 520L270 540Z" fill="#e0453a" />
              </g>
              <g opacity={ramp(t, 14.2, 15.4)} transform="translate(810 590)">
                <ellipse cx={0} cy={-40} rx={22} ry={30} fill="none" stroke="#e8f06a" strokeWidth={5} />
                <path d="M0-10V26" stroke="#e8f06a" strokeWidth={6} strokeLinecap="round" />
              </g>
              {[0.13, 0.3, 0.46, 0.62, 0.78].map((p, i) => {
                const [x, y] = wind(p);
                const a = ramp(pr, p - 0.01, p + 0.05);
                return a > 0 ? <Icon key={i} k={i} x={x + (i % 2 ? -78 : 78)} y={y} s={easeOut(a)} /> : null;
              })}
              {/* bola golf di awal jalur kiri */}
              <circle cx={lx} cy={1352} r={14} fill="#f4f1ea" opacity={ramp(t, 3.8, 5)} />
            </Svg>
          </Layer>
          <Layer d={1}>
            <Walker who="extra" view="back" x={lx} y={lerp(1340, 690, easeIO(pl))} h={lerp(380, 190, pl)} ph={t * 5.4} color="#06080c" rim="#ffd29a" opacity={ramp(t, 4.2, 5) * (1 - ramp(pl, 0.98, 1))} />
            <Walker who="extra" view="back" x={rx} y={ry + 40} h={lerp(380, 190, pr)} ph={t * 5.0} color="#06080c" rim="#9fe6ff" opacity={ramp(t, 7.4, 8.2) * (1 - ramp(pr, 0.985, 1))} />
          </Layer>
          <Layer d={1.5}>
            <Dust n={44} size={3.2} speed={9} opacity={0.6} color="#ffe5b8" seed={2} />
          </Layer>
        </CameraRig>
        <Flare x={270} y={560} color="#ffc27a" size={110} streak={5} intensity={ramp(t, 10, 11) * 0.8} ghosts={false} />
        <Flare x={810} y={560} color="#9fe6ff" size={110} streak={5} intensity={ramp(t, 14.6, 15.8) * 0.9} ghosts={false} />
        <LightLeak intensity={0.14 + merge * 0.12} colors={['#ffb25a', '#ff7a4a', '#ffe0a0']} />
      </Stage>
      <Label text={'TIGER\nWOODS'} x={270} y={230} size={50} track={10} a={ramp(t, 3.2, 4.2)} color="#ffd9a0" />
      <Label text="FOKUS SEJAK DINI" x={270} y={380} size={22} track={6} weight={600} a={ramp(t, 3.6, 4.6)} color={CREAM} />
      <Label text={'ROGER\nFEDERER'} x={810} y={230} size={50} track={10} a={ramp(t, 7.8, 8.8)} color="#bff0ff" />
      <Label text="EKSPLORASI LEBIH DULU" x={810} y={380} size={22} track={6} weight={600} a={ramp(t, 8.2, 9.2)} color={CREAM} />
      <KeyText lines={['JALUR BERBEDA']} t0={17.2} t1={22.4} y={1090} size={76} track={10} />
      <Subs cues={C2} />
    </>
  );
};

/* ════════════ 03 — WHY BREADTH MATTERS ════════════ */
const C3 = narrCues('s03');
const BX = 740;
const FL = 9;
const Person: React.FC<{x: number; y: number; s: number; c: string}> = ({x, y, s, c}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
    <circle cx={0} cy={-26} r={8} />
    <path d="M-10 -14Q0 -20 10 -14L12 12H-12Z" />
  </g>
);
export const Scene03: React.FC = () => {
  const t = useT();
  const pb = ramp(t, 1.0, 9.0);
  const lit = (i: number) => ramp(t, 9 + i * 0.7, 9.7 + i * 0.7);
  const vp = ramp(t, 16.5, 20.5);
  return (
    <>
      <Stage grade={mixGrade(GRADE.golden, GRADE.amber, ramp(t, 8, 24))} vig={0.4} ca={0.4}>
        <Shot a={0} b={17.5} fo={1.0}>
          <CameraRig cam={{y: kf(t, [[0, 120], [9, 0], [17, -60]]), z: kf(t, [[0, 1.05], [17.5, 1.18]]), x: kf(t, [[0, -60], [17.5, 90]]), focus: 1, ap: 2}} hand={0.15}>
            <Layer d={0.2}>
              <Backdrop stops={[[0, '#0a1620'], [60, '#14232c'], [100, '#0a0f14']]} />
              <Svg>
                {Array.from({length: 14}).map((_, i) => <line key={'h' + i} x1={-200} x2={1300} y1={i * 150} y2={i * 150} stroke="rgba(240,180,90,.07)" strokeWidth={2} />)}
                {Array.from({length: 10}).map((_, i) => <line key={'v' + i} y1={-200} y2={2200} x1={i * 130} x2={i * 130} stroke="rgba(240,180,90,.07)" strokeWidth={2} />)}
              </Svg>
              <Glow x={BX} y={900} r={620} color="rgba(240,170,90,.22)" ry={800} />
            </Layer>
            <Layer d={0.9}>
              <Svg>
                {/* garis bangunan tergambar bertahap */}
                <Draw d={`M${BX - 190} 1340 V500 H${BX + 190} V1340 Z`} p={pb} color={AMB} w={6} glow="#ffb25a" />
                {Array.from({length: FL}).map((_, i) => {
                  const y = 1340 - (i + 1) * 93.3;
                  return <Draw key={i} d={`M${BX - 190} ${y} H${BX + 190}`} p={ramp(pb, 0.1 + i * 0.07, 0.4 + i * 0.07)} color={rgba(AMB, 0.8)} w={3} />;
                })}
                {Array.from({length: FL}).map((_, i) =>
                  [0, 1, 2].map((k) => {
                    const x = BX - 130 + k * 130;
                    const y = 1340 - (i + 1) * 93.3 + 14;
                    const l = lit(i);
                    return (
                      <g key={`${i}-${k}`}>
                        <rect x={x - 38} y={y} width={76} height={58} fill={rgba('#ffcf8a', 0.06 + 0.5 * l)} stroke={rgba(AMB, 0.45)} strokeWidth={2} />
                        {l > 0.5 && hash(i * 3 + k) > 0.35 && <Person x={x} y={y + 52} s={1.2} c={rgba('#2a1608', 0.9)} />}
                      </g>
                    );
                  }),
                )}
                <Draw d={`M${BX - 190} 500 L${BX} 400 L${BX + 190} 500`} p={ramp(pb, 0.8, 1)} color={AMB} w={6} glow="#ffb25a" />
              </Svg>
              <Glow x={BX} y={900} r={420} color="rgba(255,190,110,.35)" opacity={ramp(t, 9, 14)} />
            </Layer>
            <Layer d={1.1}>
              <Walker who="extra" view="side" x={220} y={1350} h={640} ph={0.4} color="#05070b" rim="#ffc07a" rimAmt={0.9} opacity={ramp(t, 0.3, 1.4)} />
              {/* garis rencana dari tangan arsitek ke gambar */}
              <Svg>
                <Draw d={`M260 930 C400 880 520 900 ${BX - 190} 940`} p={ramp(t, 2, 7)} color={rgba('#ffd9a0', 0.8)} w={3} dash="6 12" />
              </Svg>
            </Layer>
            <Layer d={1.4}>
              <Svg>
                {['RASA', 'INTERAKSI', 'RUANG'].map((s, i) => {
                  const a = ramp(t, 11 + i * 1.6, 12 + i * 1.6) * (1 - ramp(t, 16.4, 17.3));
                  return a > 0 ? (
                    <g key={s} opacity={a} transform={`translate(${[300, 450, 330][i] + Math.sin(t * 1.2 + i) * 10} ${[760, 1000, 1190][i] - a * 30})`}>
                      <rect x={-84} y={-26} width={168} height={52} rx={26} fill="rgba(8,12,16,.7)" stroke={AMB} strokeWidth={2} />
                      <text textAnchor="middle" y={9} fontFamily="Montserrat" fontWeight={700} fontSize={24} letterSpacing={4} fill={CREAM}>{s}</text>
                    </g>
                  ) : null;
                })}
              </Svg>
              <Dust n={40} size={3} speed={9} opacity={0.55} color="#ffe2b0" seed={7} />
            </Layer>
          </CameraRig>
        </Shot>
        <Shot a={16.6} b={26} fi={1.0}>
          <CameraRig cam={{z: kf(t, [[16.6, 1.1], [26, 1.0]]), focus: 1, ap: 2}} hand={0.12}>
            <Layer d={0.2}>
              <Backdrop stops={[[0, '#0a1218'], [100, '#10161c']]} />
              <Glow x={540} y={760} r={700} color="rgba(255,190,110,.18)" ry={600} />
            </Layer>
            <Layer d={0.8}>
              <Svg style={{mixBlendMode: 'screen'}}>
                <circle cx={lerp(290, 440, easeIO(vp))} cy={760} r={230} fill={rgba(AMB, 0.2)} stroke={AMB} strokeWidth={5} />
                <circle cx={lerp(790, 640, easeIO(vp))} cy={760} r={230} fill={rgba(TEAL, 0.18)} stroke={TEAL} strokeWidth={5} />
                <ellipse cx={540} cy={760} rx={lerp(0, 100, easeIO(vp))} ry={lerp(0, 212, easeIO(vp))} fill="rgba(255,244,214,.5)" />
              </Svg>
              <Label text={'ARSITEKTUR'} x={lerp(290, 420, easeIO(vp)) - 60} y={730} size={26} track={5} w={300} a={ramp(t, 17.4, 18.6)} color="#ffe0b0" />
              <Label text={'PSIKOLOGI'} x={lerp(790, 660, easeIO(vp)) + 60} y={730} size={26} track={5} w={300} a={ramp(t, 17.8, 19)} color="#c8f0ff" />
              <Net n={34} area={[120, 1000, 960, 1320]} seed={11} p={ramp(t, 20, 25)} color={AMB} color2={TEAL} link={250} />
            </Layer>
            <Layer d={1.3}>
              <Dust n={36} size={3} speed={8} opacity={0.55} color="#ffe2b0" seed={5} />
            </Layer>
          </CameraRig>
          <Flare x={540} y={760} color="#fff0d0" size={140} streak={7} intensity={ramp(t, 19.5, 21) * 0.9} ghosts={false} />
        </Shot>
      </Stage>
      <KeyText lines={['MENGHUBUNGKAN']} t0={20.8} t1={25.8} y={380} size={74} track={10} />
      <Subs cues={C3} />
    </>
  );
};

/* ════════════ 04 — KIND LEARNING ENVIRONMENTS ════════════ */
const C4 = narrCues('s04');
const SETUP: [number, number, number][] = [
  [0, 0, 4 | 8], [1, 0, 2 | 8], [2, 0, 3 | 8], [3, 0, 5 | 8], [4, 0, 6 | 8], [5, 0, 3 | 8], [7, 0, 4 | 8],
  [0, 1, 1 | 8], [1, 1, 1 | 8], [2, 1, 1 | 8], [4, 1, 1 | 8], [6, 1, 1 | 8],
  [0, 6, 1], [1, 6, 1], [3, 6, 1], [5, 6, 1], [6, 6, 1], [7, 6, 1],
  [0, 7, 4], [2, 7, 3], [3, 7, 5], [4, 7, 6], [6, 7, 2], [7, 7, 4],
];
export const Scene04: React.FC = () => {
  const t = useT();
  const cyc = (t * 0.34) % 1;
  const mv = Math.floor(t * 0.34) % 3;
  const MOVES: [number, number, number, number][] = [[6, 7, 5, 5], [3, 6, 3, 4], [4, 7, 2, 5]];
  const [c0, r0, c1, r1] = MOVES[mv];
  const kp = easeIO(ramp(cyc, 0.1, 0.7));
  const pcs: [number, number, number][] = SETUP.filter(([c, r]) => !(c === c0 && r === r0)).map((p) => p);
  const piece = SETUP.find(([c, r]) => c === c0 && r === r0);
  const moving: [number, number, number][] = piece ? [[lerp(c0, c1, kp), lerp(r0, r1, kp), piece[2]]] : [];
  const loopP = ramp(t, 12, 16);
  const curveP = ramp(t, 17.5, 22.5);
  const CV = 'M110 1220 C400 1200 520 1080 640 800 S900 400 1000 300';
  return (
    <>
      <Stage grade={GRADE.cool} vig={0.42} ca={0.5}>
        <CameraRig cam={{x: kf(t, [[0, -90], [12, 40], [23, 0]]), y: kf(t, [[0, 40], [23, -30]]), z: kf(t, [[0, 1.0], [14, 1.14], [23, 1.04]]), focus: 1, ap: 3}} hand={0.18}>
          <Layer d={0.2}>
            <Backdrop stops={[[0, '#070d14'], [55, '#13222f'], [100, '#070b10']]} />
            <Bokeh n={14} colors={['#9cc4ea', '#c9e0f2', '#7fd0ff']} area={[0, 200, 1080, 1100]} minR={30} maxR={90} seed={3} opacity={0.35} />
          </Layer>
          <Layer d={1}>
            <Board cy={860} size={940} tilt={63} pieces={[...pcs, ...moving]} hl={[[c1, r1]]} glow="#7fd0ff" />
          </Layer>
          <Layer d={1.35}>
            <Svg style={{mixBlendMode: 'screen'}}>
              {/* putaran aksi → hasil → koreksi */}
              <circle cx={540} cy={450} r={150} fill="none" stroke={rgba(TEAL, 0.25)} strokeWidth={3} opacity={loopP * (1 - ramp(t, 16.8, 17.6))} />
              <Draw d="M540 300 A150 150 0 1 1 539.9 300" p={loopP} color={TEAL} w={6} glow="#8fe3ff" op={1 - ramp(t, 16.8, 17.6)} />
              {[['AKSI', 540, 292], ['HASIL', 690, 470], ['KOREKSI', 390, 470]].map(([s, x, y], i) => (
                <g key={s as string} opacity={ramp(t, 12.2 + i * 1.1, 13.2 + i * 1.1) * (1 - ramp(t, 16.8, 17.6))}>
                  <circle cx={x as number} cy={y as number} r={10} fill="#fff6e0" />
                  <text x={x as number} y={(y as number) + (i === 0 ? -26 : 46)} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={28} letterSpacing={5} fill={CREAM}>{s as string}</text>
                </g>
              ))}
              <Draw d={CV} p={curveP} color={AMB} w={10} glow="#ffb25a" />
              {curveP > 0.02 && <circle cx={lerp(110, 1000, curveP) * 0 + (() => { const k = clamp(curveP); return 110 * (1 - k) ** 3 + 3 * 400 * k * (1 - k) ** 2 + 3 * 520 * k * k * (1 - k) + 640 * k ** 3; })()} cy={1220 - 920 * curveP * curveP * 0.9} r={14} fill="#fff1d0" opacity={curveP < 0.35 ? 1 : 0} />}
            </Svg>
            <Label text="KEMAJUAN" x={880} y={250} size={30} track={8} w={360} a={ramp(t, 20, 21.2)} color="#ffe0b0" />
          </Layer>
          <Layer d={1.6}>
            <Dust n={30} size={3} speed={8} opacity={0.4} color="#d0e6f5" seed={6} blur={0.5} />
          </Layer>
        </CameraRig>
        <Shafts x={900} y={80} angle={196} color="#bfe4ff" opacity={0.16} />
      </Stage>
      <KeyText lines={['ATURAN STABIL']} t0={5.0} t1={9.2} y={260} size={72} track={10} glow="rgba(127,208,255,.6)" />
      <Subs cues={C4} />
    </>
  );
};

/* ════════════ 05 — WICKED LEARNING ENVIRONMENTS ════════════ */
const C5 = narrCues('s05');
const FlipCard: React.FC<{x: number; label: string; up: boolean; a: number; flip?: number}> = ({x, label, up, a, flip = 0}) => (
  <div style={{position: 'absolute', left: x, top: 470, width: 400, height: 560, opacity: a, transform: `perspective(1200px) rotateY(${flip * 180}deg)`, transformStyle: 'preserve-3d'}}>
    <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', background: 'rgba(8,12,18,.82)', border: `3px solid ${up ? TEAL : '#e0654a'}`, borderRadius: 28, boxShadow: `0 0 60px ${rgba(up ? TEAL : '#e0654a', 0.35)}`}}>
      <div style={{textAlign: 'center', marginTop: 44, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 36, letterSpacing: 8, color: CREAM}}>{label}</div>
      <svg width={400} height={380} viewBox="0 0 400 380" style={{position: 'absolute', top: 130}}>
        <path d={up ? 'M60 300 L180 180 L240 240 L340 90' : 'M60 90 L180 200 L240 140 L340 300'} fill="none" stroke={up ? TEAL : '#e0654a'} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        <path d={up ? 'M280 90H340V150' : 'M280 300H340V240'} fill="none" stroke={up ? TEAL : '#e0654a'} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </div>
);
export const Scene05: React.FC = () => {
  const t = useT();
  const chaos = ramp(t, 0, 7);
  const gl = (t > 10.5 && t < 11.1) || (t > 14.0 && t < 14.6) ? 40 : 0;
  const ball = ramp(t, 14.6, 18.6);
  const echo = ramp(t, 21.0, 23.0);
  return (
    <>
      <Stage grade={mixGrade(GRADE.night, GRADE.desat, ramp(t, 20, 26))} vig={0.5} ca={1.2 + chaos} glitch={gl} heart={0.25}>
        <CameraRig cam={{x: kf(t, [[0, 80], [9, -60], [27, 0]]), z: kf(t, [[0, 1.12], [9, 1.0], [27, 1.1]]), r: vnoise(t * 0.5, 4) * 1.6 * (1 - ramp(t, 21, 26)), focus: 1, ap: 4}} hand={0.5}>
          <Layer d={0.2}>
            <Backdrop stops={[[0, '#05070c'], [50, '#1a1f2c'], [100, '#07080c']]} />
            <Bokeh n={10} colors={['#7a8fb0', '#e0654a', '#9cc4ea']} area={[0, 200, 1080, 1100]} minR={40} maxR={110} seed={8} opacity={0.22} />
          </Layer>
          <Shot a={0} b={9.5} fo={0.8}>
            <Layer d={1}>
              <Board cy={860} size={940} tilt={63} chaos={chaos} pieces={SETUP.slice(0, 14)} c1="#9aa6b8" c2="#1c2736" glow="#e0654a" />
            </Layer>
          </Shot>
          <Shot a={8.8} b={14.6} fi={0.8} fo={0.6}>
            <Layer d={1}>
              <Svg>
                {Array.from({length: 7}).map((_, i) => <Draw key={i} d={`M${60 + i * 150} ${300 + (i % 3) * 120} L${140 + i * 130} ${1250 - (i % 2) * 200}`} p={1} color={rgba('#e0654a', 0.25)} w={3} dash="10 18" />)}
              </Svg>
              <FlipCard x={90} label="HARI INI" up a={ramp(t, 9.8, 10.8)} />
              <FlipCard x={590} label="BESOK" up={false} a={ramp(t, 11.4, 12.4)} flip={0} />
              <Label text="≠" x={540} y={680} size={110} track={0} w={200} a={ramp(t, 12.6, 13.4)} color="#f0b45a" />
            </Layer>
          </Shot>
          <Shot a={14.0} b={27} fi={0.9}>
            <Layer d={0.8}>
              <Svg>
                <path d="M120 1100 Q540 380 960 1100" fill="none" stroke={rgba('#f0b45a', 0.18)} strokeWidth={3} strokeDasharray="8 14" />
                <circle cx={lerp(120, 960, ball)} cy={1100 - Math.sin(ball * Math.PI) * 520} r={20} fill="#ffe0b0" opacity={ball > 0 && ball < 1 ? 1 : 0} />
                {Array.from({length: 4}).map((_, k) => <circle key={k} cx={lerp(120, 960, Math.max(0, ball - k * 0.04))} cy={1100 - Math.sin(Math.max(0, ball - k * 0.04) * Math.PI) * 520} r={14 - k * 3} fill={rgba('#ffe0b0', 0.3 - k * 0.06)} opacity={ball > 0 && ball < 1 ? 1 : 0} />)}
                <circle cx={960} cy={1100} r={46} fill="none" stroke={rgba('#f0b45a', 0.5)} strokeWidth={4} />
                {[1, 2, 3].map((k) => <circle key={k} cx={960} cy={1100} r={46 + echo * k * 120} fill="none" stroke={rgba(TEAL, (1 - echo) * 0.7)} strokeWidth={4} opacity={echo > 0 && echo < 1 ? 1 : 0} />)}
                <circle cx={120} cy={1100} r={26} fill="#05070b" stroke="#ffe0b0" strokeWidth={3} />
              </Svg>
              <Label text="UMPAN BALIK" x={540} y={1150} size={30} track={8} w={800} a={ramp(t, 15.4, 16.4) * 0.9} color={CREAM} />
              <Label text={`+ ${Math.max(0, Math.min(7, (t - 14.6))).toFixed(1)} dtk`} x={540} y={1200} size={42} track={4} w={500} a={ramp(t, 16, 17)} color="#e0654a" />
            </Layer>
            <Layer d={1.1}>
              <Net n={38} area={[90, 360, 990, 960]} seed={21} p={ramp(t, 20, 26)} color={AMB} color2={TEAL} link={260} opacity={ramp(t, 20, 22)} />
            </Layer>
            <Layer d={1.3}>
              <Fog color="#8fa2bc" opacity={0.42 * (1 - ramp(t, 20, 24))} y={380} h={900} speed={7} layers={3} />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Label key={i} text="?" x={140 + i * 160} y={430 + (i % 3) * 190} w={100} size={86} track={0} weight={800} a={0.28 * (1 - ramp(t, 20, 23)) * (0.5 + 0.5 * Math.sin(t * 1.5 + i))} color="#b8c4d6" />
              ))}
            </Layer>
          </Shot>
        </CameraRig>
        <RainOverlay />
      </Stage>
      <KeyText lines={['WICKED']} t0={0.9} t1={5.6} y={300} size={124} track={22} glitch={1} glow="rgba(224,101,74,.55)" />
      <Subs cues={C5} />
    </>
  );
};
const RainOverlay: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 40%, transparent 40%, rgba(40,10,10,.28))', mixBlendMode: 'multiply'}} />
);

/* ════════════ 06 — THE POWER OF TRANSFER ════════════ */
const C6 = narrCues('s06');
const OR = [
  {l: 'MUSIK', c: '#f0b45a'},
  {l: 'OLAHRAGA', c: '#e0654a'},
  {l: 'SENI', c: '#c78bd8'},
  {l: 'SAINS', c: '#7fd0e8'},
];
export const Scene06: React.FC = () => {
  const t = useT();
  const door = easeIO(ramp(t, 18.5, 21.5));
  const tries = Math.floor(ramp(t, 3, 9.6) * 5);
  const kp = (t - 3) % 1.32;
  const jump = t > 3 && t < 9.6 ? Math.sin(clamp(kp / 0.9) * Math.PI) : 0;
  const fly = easeIO(ramp(t, 15.2, 18.4));
  const sock = {x: 760, y: 820};
  return (
    <>
      <Stage grade={mixGrade(GRADE.desat, GRADE.amber, ramp(t, 8, 20))} vig={0.4} ca={0.5}>
        <CameraRig cam={{x: kf(t, [[0, 40], [10, -20], [16, 0], [25, 40]]), z: kf(t, [[0, 1.0], [14, 1.12], [18.5, 1.2], [25, 1.0]]), focus: 1, ap: 2}} hand={0.22}>
          <Layer d={0.2}>
            <Backdrop stops={[[0, '#120d0a'], [50, '#2a1c14'], [100, '#0a0706']]} />
            <Glow x={760} y={860} r={620} color={`rgba(255,200,130,${0.25 + door * 0.5})`} ry={760} />
          </Layer>
          <Layer d={0.7}>
            <Svg>
              <rect x={560} y={430} width={400} height={840} rx={20} fill="#17110d" stroke={rgba(AMB, 0.6)} strokeWidth={5} />
              <rect x={590} y={460} width={340} height={780} rx={10} fill="#0d0907" stroke={rgba(AMB, 0.25)} strokeWidth={3} />
              {/* soket kunci berbentuk bintang: masalah baru */}
              <g transform={`translate(${sock.x} ${sock.y})`}>
                <polygon points="0,-62 17,-20 62,-20 26,8 40,52 0,26 -40,52 -26,8 -62,-20 -17,-20" fill="#050403" stroke={door > 0.05 ? '#fff0c8' : rgba(AMB, 0.9)} strokeWidth={5} style={{filter: `drop-shadow(0 0 ${14 + door * 30}px #ffb25a)`}} />
              </g>
              {/* pintu terbuka: panel menyusut */}
              <rect x={560} y={430} width={400 * (1 - door)} height={840} fill={rgba('#fff1d0', door * 0.9)} opacity={door > 0 ? 1 : 0} />
            </Svg>
            <Label text="MASALAH BARU" x={760} y={340} size={30} track={9} w={520} a={ramp(t, 0.8, 1.8) * (1 - ramp(t, 9.6, 10.6))} color="#ffe0b0" />
          </Layer>
          <Layer d={1}>
            <Walker who="extra" view="side" x={300} y={1330} h={660} ph={0.4} color="#05070b" rim="#ffc07a" opacity={1 - ramp(t, 9.6, 10.6)} />
            <Svg>
              {/* kunci yang sama dicoba berulang, selalu gagal */}
              {t > 3 && t < 10 && (
                <g transform={`translate(${lerp(360, 640, jump)} ${900 - jump * 20}) rotate(${-8 + jump * 8})`} opacity={1 - ramp(t, 9.2, 10)}>
                  <circle cx={0} cy={0} r={16} fill="none" stroke={AMB} strokeWidth={6} />
                  <path d="M16 0H70M54 0V14M68 0V12" stroke={AMB} strokeWidth={6} strokeLinecap="round" />
                </g>
              )}
              {t > 3 && t < 9.8 && jump > 0.9 && <circle cx={sock.x} cy={sock.y} r={90} fill="none" stroke="#e0654a" strokeWidth={6} opacity={0.8} />}
            </Svg>
            <Label text={`GAGAL × ${Math.min(5, tries)}`} x={260} y={540} size={34} track={6} w={420} a={ramp(t, 4.5, 5.5) * (1 - ramp(t, 9.6, 10.4))} color="#e0654a" />
            <Walker who="extra" view="side" x={300} y={1330} h={660} ph={0.4} color="#05070b" rim="#ffc07a" opacity={ramp(t, 9.6, 10.8)} />
          </Layer>
          <Layer d={1.2}>
            <Svg>
              {OR.map((o, i) => {
                const a = ramp(t, 10.4 + i * 0.6, 11.4 + i * 0.6);
                const ang = t * 0.8 + (i * Math.PI) / 2;
                const ox = 330 + Math.cos(ang) * 120;
                const oy = 800 + Math.sin(ang) * 60;
                const isKey = i === 3;
                const x = isKey ? lerp(ox, sock.x, fly) : ox;
                const y = isKey ? lerp(oy, sock.y - Math.sin(fly * Math.PI) * 220, fly) : oy;
                const fade = isKey ? 1 - ramp(fly, 0.95, 1) : 1 - ramp(t, 15.4, 16.6) * 0.6;
                return (
                  <g key={o.l} opacity={a * fade}>
                    <circle cx={x} cy={y} r={50} fill={rgba(o.c, 0.15)} />
                    <circle cx={x} cy={y} r={22} fill={o.c} style={{filter: `drop-shadow(0 0 16px ${o.c})`}} />
                    {!isKey || fly < 0.05 ? <text x={x} y={y + 62} textAnchor="middle" fontFamily="Montserrat" fontWeight={700} fontSize={20} letterSpacing={4} fill={CREAM}>{o.l}</text> : null}
                  </g>
                );
              })}
              {fly > 0.02 && fly < 1 && <path d={`M330 780 Q 520 ${480} ${sock.x} ${sock.y}`} fill="none" stroke={rgba(TEAL, 0.35)} strokeWidth={4} strokeDasharray="6 12" />}
            </Svg>
          </Layer>
          <Layer d={1.5}>
            <Dust n={40} size={3} speed={9} opacity={0.55} color="#ffe2b0" seed={12} />
          </Layer>
        </CameraRig>
        <Shafts x={760} y={860} angle={270} color="#ffe2b0" opacity={door * 0.6} />
        <Flare x={sock.x} y={sock.y} color="#fff0d0" size={180} streak={8} intensity={ramp(t, 18.2, 19.6) * (1 - ramp(t, 21.5, 24)) * 1.1} ghosts={false} />
      </Stage>
      <FlashAt at={[18.5]} dur={0.3} peak={0.55} color="#fff0d0" />
      <KeyText lines={['TRANSFER', 'OF LEARNING']} t0={17.6} t1={24.4} y={270} size={82} track={10} />
      <Subs cues={C6} />
    </>
  );
};

/* ════════════ 07 — THE COUNTERARGUMENT ════════════ */
const C7 = narrCues('s07');
export const Scene07: React.FC = () => {
  const t = useT();
  const ang = 16 * Math.exp(-t * 0.42) * Math.cos(t * 2.3);
  const tJ = easeIO(ramp(t, 9, 12.5));
  const a1 = ramp(t, 0.5, 1.5);
  return (
    <>
      <Stage grade={GRADE.desat} vig={0.42} ca={0.4}>
        <CameraRig cam={{z: kf(t, [[0, 1.0], [15, 1.1]]), y: kf(t, [[0, 0], [15, -20]]), focus: 1, ap: 2}} hand={0.12}>
          <Layer d={0.2}>
            <Backdrop stops={[[0, '#0c0d10'], [55, '#262320'], [100, '#0a0a0c']]} />
            <Glow x={540} y={760} r={620} color="rgba(220,190,150,.18)" ry={520} />
          </Layer>
          <Layer d={1}>
            <Svg>
              <path d="M540 1330V760" stroke="#2c2a28" strokeWidth={26} strokeLinecap="round" />
              <path d="M410 1340H670" stroke="#2c2a28" strokeWidth={30} strokeLinecap="round" />
              <g transform={`rotate(${ang} 540 700)`} opacity={a1}>
                <path d="M200 700H880" stroke="#8d8576" strokeWidth={12} strokeLinecap="round" />
                <circle cx={540} cy={700} r={20} fill="#bfae8a" />
                {[200, 880].map((x, i) => (
                  <g key={x} transform={`rotate(${-ang} ${x} 700)`}>
                    <path d={`M${x} 700L${x - 90} 900M${x} 700L${x + 90} 900`} stroke="#8d8576" strokeWidth={4} />
                    <path d={`M${x - 130} 900H${x + 130}`} stroke="#bfae8a" strokeWidth={10} strokeLinecap="round" />
                    {i === 0 ? (
                      <g>
                        <rect x={x - 28} y={680 + 140} width={56} height={0} />
                        <rect x={x - 26} y={900 - 300} width={52} height={300} fill={rgba(AMB, 0.85)} style={{filter: 'drop-shadow(0 0 22px #ffb25a)'}} />
                        <path d={`M${x - 26} ${900 - 300}V${900 - 300 + 300}`} stroke="none" />
                      </g>
                    ) : (
                      <rect x={x - 120} y={900 - 52} width={240} height={52} fill={rgba(TEAL, 0.85)} style={{filter: 'drop-shadow(0 0 22px #8fe3ff)'}} />
                    )}
                  </g>
                ))}
              </g>
              {/* merge: huruf T */}
              <g opacity={tJ}>
                <rect x={440} y={430} width={200} height={50} fill={rgba(TEAL, 0.9)} />
                <rect x={515} y={430} width={50} height={330} fill={rgba(AMB, 0.9)} style={{filter: 'drop-shadow(0 0 22px #ffb25a)'}} />
              </g>
            </Svg>
            <Label text="SPESIALIS" x={200} y={960} size={28} track={7} w={420} a={a1 * (1 - tJ)} color="#ffe0b0" />
            <Label text="GENERALIS" x={880} y={960} size={28} track={7} w={420} a={a1 * (1 - tJ)} color="#c8f0ff" />
            <Label text={'PERAN\nYANG BERBEDA'} x={540} y={820} size={42} track={9} w={900} a={ramp(t, 11.5, 12.8)} color={CREAM} />
          </Layer>
          <Layer d={1.4}>
            <Dust n={28} size={3} speed={8} opacity={0.4} color="#e8dcc4" seed={30} />
          </Layer>
        </CameraRig>
      </Stage>
      <Subs cues={C7} />
    </>
  );
};

/* ════════════ 08 — FINAL REFLECTION ════════════ */
const C8 = narrCues('s08');
export const Scene08: React.FC = () => {
  const t = useT();
  const net = ramp(t, 1.5, 14);
  return (
    <>
      <Stage grade={GRADE.hour} vig={0.4} ca={0.6}>
        <CameraRig cam={{z: kf(t, [[0, 1.3], [19, 1.0]]), y: kf(t, [[0, 140], [19, 0]]), focus: 1, ap: 2}} hand={0.15}>
          <Layer d={0.1}>
            <Backdrop stops={[[0, '#141a2e'], [30, '#5a4a6a'], [48, '#e09a62'], [60, '#ffc27a'], [100, '#1a1410']]} />
            <Sun x={760} y={1020} r={96} halo="#ffae55" />
          </Layer>
          <Layer d={0.4}>
            <Net n={44} area={[60, 240, 1020, 980]} seed={5} p={net} color="#ffe2b0" color2="#bfe4ff" link={250} nodeR={7} />
          </Layer>
          <Layer d={0.7}>
            <Svg>
              <path d="M-100 1500 C150 1280 330 1200 520 1250 C760 1310 900 1220 1180 1380 L1180 1900 L-100 1900Z" fill="#0d0b0a" />
            </Svg>
            <Fog color="#f6c88e" opacity={0.28} y={1240} h={300} speed={5} />
          </Layer>
          <Layer d={1}>
            <Walker who="extra" view="back" x={470} y={1262} h={420} ph={0.2} color="#07060a" rim="#ffc27a" rimAmt={1} />
          </Layer>
          <Layer d={1.5}>
            <Dust n={50} size={3.4} speed={9} opacity={0.7} color="#ffe2b0" seed={3} blur={0.5} />
          </Layer>
        </CameraRig>
        <Flare x={760} y={1020} color="#ffc27a" size={150} streak={9} intensity={0.8} ghosts={false} />
        <LightLeak intensity={0.2} colors={['#ffa24a', '#ff7a4a', '#ffe0a0']} />
      </Stage>
      <KeyText lines={['RANGE']} t0={14.4} t1={18.8} y={520} size={150} track={26} />
      <Subs cues={C8} />
    </>
  );
};

/* ════════════ 09 — REFERENSI ════════════ */
export const Scene09: React.FC = () => {
  const t = useT();
  return (
    <Stage grade={GRADE.black} vig={0.55} bg="#000">
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 40%, #15110d, #000 70%)'}} />
      <div style={{position: 'absolute', left: 90, right: 90, top: 330, opacity: ramp(t, 0, 0.8)}}>
        <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 54, letterSpacing: 12, color: '#f4c877', textShadow: '0 0 30px rgba(244,200,119,.4)'}}>REFERENSI</div>
        <div style={{marginTop: 24, height: 2, width: 360 * ramp(t, 0.2, 1.4), background: 'linear-gradient(90deg,#f4c877,transparent)'}} />
      </div>
      <div style={{position: 'absolute', left: 90, right: 90, top: 520, opacity: ramp(t, 0.8, 1.4), transform: `translateY(${(1 - ramp(t, 0.8, 1.4)) * 18}px)`}}>
        <div style={{fontFamily: 'Montserrat', fontWeight: 700, fontSize: 36, color: CREAM}}>{REF.a}</div>
        <div style={{fontFamily: '"Cormorant Garamond", Georgia, serif', fontStyle: 'italic', fontWeight: 500, fontSize: 46, color: '#e8dcc4', marginTop: 6}}>{REF.t}</div>
        <div style={{fontFamily: 'Montserrat', fontWeight: 500, fontSize: 26, color: 'rgba(244,241,234,.55)', marginTop: 6}}>{REF.d}</div>
      </div>
      <div style={{position: 'absolute', left: 90, right: 90, top: 860}}>
        <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 24, letterSpacing: 8, color: '#f4c877', opacity: ramp(t, 1.4, 2.0), marginBottom: 18}}>KONSEP UTAMA</div>
        {CONCEPTS.map((c, i) => {
          const a = ramp(t, 1.6 + i * 0.3, 2.1 + i * 0.3);
          return (
            <div key={c} style={{opacity: a, transform: `translateX(${(1 - a) * 24}px)`, fontFamily: 'Montserrat', fontWeight: 500, fontSize: 32, color: CREAM, marginBottom: 14, display: 'flex', gap: 18}}>
              <span style={{color: '#f4c877'}}>•</span>
              {c}
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 90, right: 90, top: 1520, textAlign: 'center', opacity: ramp(t, 3.6, 4.6), fontFamily: 'Montserrat', fontWeight: 500, fontSize: 26, letterSpacing: 1, lineHeight: 1.5, color: 'rgba(244,241,234,.6)'}}>
        Naskah merupakan adaptasi edukatif,
        <br />
        bukan kutipan langsung dari buku.
      </div>
      <Dust n={24} size={2} speed={5} opacity={0.35} color="#f4e4c0" seed={2} />
    </Stage>
  );
};

export const _x = {H, W, seg, SVG, loop, rgba};
