import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ACTS, cuesOf} from '../script';
import {Backdrop, BigText, Camera, C, FONT, Layer, Particles, Subs, W, ease, easeIn, easeOut, loop, rnd, useT, whipStyle} from '../lib';
import {ANGER, FEAR, HOPE, NEUTRAL, blend, Face} from '../Face';

const A = ACTS[2];
const cues = cuesOf(A);
const DUR = A.end - A.start;

const WORDS = ['BREAKING', 'KRISIS', 'HARAPAN', 'SKANDAL', 'JANJI', 'ANCAMAN', 'VIRAL', 'FAKTA?', 'SURVEI', 'DEBAT', 'OPINI', 'TERUNGKAP'];

const Card: React.FC<{i: number; t: number; show: number; groupA: number}> = ({i, t, show, groupA}) => {
  const ang = (i / WORDS.length) * Math.PI * 2 + 0.4;
  const rx = 400 + rnd(i) * 130;
  const ry = 520 + rnd(i + 2) * 130;
  const cx = 540 + Math.cos(ang) * rx + loop(t, 5 + rnd(i) * 2, rnd(i + 1)) * 14;
  const cy = 790 + Math.sin(ang) * ry + loop(t, 6 + rnd(i) * 2, rnd(i + 3)) * 16;
  const isA = rnd(i + 11) < 0.5;
  const col = isA ? C.warm : C.cool;
  const w = 300;
  const h = 170;
  const o = ease(show, 0.04 * i, 0.04 * i + 0.5) * 0.9;
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - w / 2,
        top: cy - h / 2,
        width: w,
        height: h,
        borderRadius: 14,
        background: 'rgba(14,18,30,0.85)',
        border: `2px solid ${col}${groupA > 0 ? 'cc' : '44'}`,
        boxShadow: groupA > 0 ? `0 0 26px ${col}55` : 'none',
        opacity: o,
        transform: `rotate(${(rnd(i + 5) - 0.5) * 10}deg)`,
        padding: 16,
        boxSizing: 'border-box',
      }}
    >
      <div style={{display: 'inline-block', fontFamily: FONT, fontWeight: 800, fontSize: 15, letterSpacing: 3, padding: '4px 10px', borderRadius: 8, background: col, color: '#0b0d14', opacity: 0.4 + 0.6 * groupA}}>
        {isA ? 'KELOMPOKKU' : 'KELOMPOK LAIN'}
      </div>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 34, letterSpacing: 3, color: C.text, marginTop: 14}}>{WORDS[i]}</div>
      <div style={{height: 8, borderRadius: 4, background: 'rgba(244,241,234,0.22)', marginTop: 14, width: '86%'}} />
      <div style={{height: 8, borderRadius: 4, background: 'rgba(244,241,234,0.14)', marginTop: 8, width: '60%'}} />
    </div>
  );
};

export const Act03: React.FC = () => {
  const t = useT();
  const [c0, c1, c2, c3, c4, c5, c6] = cues;
  const w = (a: number, b: number) => ease(t, a - 0.5, a + 0.3) * (1 - ease(t, b - 0.3, b + 0.5));
  const wf = w(c1.start, c2.start);
  const wh = w(c2.start, c3.start);
  const wa = w(c3.start, c4.start);

  let e = NEUTRAL;
  e = blend(e, FEAR, wf);
  e = blend(e, HOPE, wh);
  e = blend(e, ANGER, wa);

  const blinkPh = (t % 3.7) / 3.7;
  const blink = blinkPh > 0.96 ? Math.sin(((blinkPh - 0.96) / 0.04) * Math.PI) : 0;
  const bpm = 60 + ease(t, 0, DUR, 0, 22);
  const beat = Math.pow(Math.max(0, Math.sin(((t * bpm) / 60) * Math.PI * 2)), 12);
  const tight = 0.55 + wf * 0.12 + wa * 0.1;
  const anger = wa > 0.4 ? Math.sin(t * 90) * 2.2 * wa : 0;
  const groupA = ease(t, c5.start, c6.start + 1.5);

  // whip pan keluar menuju Act 04
  const wp = ease(t, DUR - 0.8, DUR, 0, 1, easeIn);
  const cam = {x: -wp * 900, y: anger, s: ease(t, 0, DUR, 1.0, 1.14, (x) => x)};
  const show = ease(t, c0.start, c0.start + 3.5);

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={whipStyle(wp, -1)}>
        <Camera cam={cam}>
          <Layer d={0.3}>
            <Backdrop top="#0a1020" bottom={C.bg0} t={t} fog={wa > 0.3 ? 'rgba(255,60,60,0.10)' : wh > 0.3 ? 'rgba(255,150,70,0.10)' : 'rgba(80,140,210,0.10)'} />
          </Layer>
          <Layer d={0.55} style={{filter: 'blur(3px)', opacity: 0.8}}>
            {WORDS.slice(0, 6).map((_, i) => (
              <Card key={i} i={i} t={t} show={show} groupA={groupA} />
            ))}
          </Layer>
          <Layer d={1.0}>
            <div style={{position: 'absolute', left: 540 - 330, top: 382, transform: `scale(${1 + beat * 0.008})`, transformOrigin: '50% 40%'}}>
              <Face e={e} blink={blink} tint={groupA > 0 ? (Math.floor(t / 2.2) % 2 === 0 ? C.warm : C.cool) : undefined} tintOp={groupA * 0.4} />
            </div>
          </Layer>
          <Layer d={1.45}>
            {WORDS.slice(6).map((_, k) => (
              <Card key={k + 6} i={k + 6} t={t} show={show} groupA={groupA} />
            ))}
          </Layer>
          <Layer d={1.6}>
            <Particles t={t} n={18} seed={5} color={wa > 0.3 ? 'rgba(255,100,80,0.5)' : 'rgba(244,241,234,0.45)'} />
          </Layer>
        </Camera>
        {/* denyut jantung halus: vinyet menyempit mengikuti detak */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) ${(tight + 0.1 - beat * 0.04) * 100}%, rgba(0,0,0,0.75) 100%)`,
          }}
        />
      </AbsoluteFill>
      <BigText
        t={t}
        start={c1.start}
        end={c4.start}
        y={230}
        size={68}
        lines={[
          {text: 'FEAR.', color: C.cyan, at: c1.start},
          {text: 'HOPE.', color: C.warm, at: c2.start},
          {text: 'ANGER.', color: C.red, at: c3.start},
        ]}
      />
      <Subs cues={cues} t={t} />
    </AbsoluteFill>
  );
};
