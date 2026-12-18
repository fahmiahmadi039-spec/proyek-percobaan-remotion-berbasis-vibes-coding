import React from 'react';
import {CameraRig, GRADE, H, Layer, Shot, Stage, W, clamp, easeIO, hash, kf, lerp, mapT, mixGrade, ramp, seg, useT, heartbeat, vnoise} from '../lib/core';
import {Backdrop, Blinds, Glow, LampGlow, PhotoFrame, Pendant, Plant, SVG, StringLights, Tree, TreeLayer, Sun} from '../lib/art';
import {Bokeh, Dust, Fog, LightLeak, Sheen, Shafts} from '../lib/fx';
import {Bust, Hand, Portrait, Walker} from '../lib/people';
import {Ink, KeyText, Quote, Subs} from '../lib/text';
import {CafeBack, FlashAt, NightCityWindow, narrCues} from './common';
import {EventBGLite, ShotCafe, ShotYoung} from './A';

/* ════════════════════ SCENE 04 — KETIKA REALITAS MULAI DATANG ════════════════════ */
const C4 = narrCues('s04');

const WallClock: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 70}) => {
  const t = useT();
  const sec = Math.floor(t) * 6;
  return (
    <SVG>
      <circle cx={x} cy={y} r={r + 8} fill="#2a1a10" />
      <circle cx={x} cy={y} r={r} fill="#e9dcc0" />
      {Array.from({length: 12}).map((_, i) => (
        <line key={i} x1={x + Math.sin((i * Math.PI) / 6) * (r - 8)} y1={y - Math.cos((i * Math.PI) / 6) * (r - 8)} x2={x + Math.sin((i * Math.PI) / 6) * (r - 2)} y2={y - Math.cos((i * Math.PI) / 6) * (r - 2)} stroke="#3a2a1a" strokeWidth={3} />
      ))}
      <line x1={x} y1={y} x2={x + Math.sin((t / 60) * Math.PI * 2) * (r - 14)} y2={y - Math.cos((t / 60) * Math.PI * 2) * (r - 14)} stroke="#2a1a10" strokeWidth={5} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + Math.sin((t / 720) * Math.PI * 2 + 2.4) * (r - 30)} y2={y - Math.cos((t / 720) * Math.PI * 2 + 2.4) * (r - 30)} stroke="#2a1a10" strokeWidth={7} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + Math.sin((sec / 360) * Math.PI * 2) * (r - 8)} y2={y - Math.cos((sec / 360) * Math.PI * 2) * (r - 8)} stroke="#a33" strokeWidth={2} />
    </SVG>
  );
};

const Steam: React.FC<{x: number; y: number; seed?: number}> = ({x, y, seed = 1}) => {
  const t = useT();
  return (
    <>
      {Array.from({length: 5}).map((_, i) => {
        const p = ((t * 0.35 + i / 5 + seed) % 1 + 1) % 1;
        return <div key={i} style={{position: 'absolute', left: x - 30 + Math.sin(p * 6 + i) * 20, top: y - p * 200, width: 70, height: 70, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,240,215,.35), transparent)', opacity: Math.sin(p * Math.PI) * 0.7, transform: `scale(${0.6 + p * 1.8})`}} />;
      })}
    </>
  );
};

const DiningShot: React.FC = () => {
  const t = useT();
  const cam = {x: mapT(t, 0, 7.6, 20, -30), y: mapT(t, 0, 7.6, -10, 20), z: mapT(t, 0, 7.6, 1.0, 1.16), focus: kf(t, [[0, 1.1], [3.2, 1.1], [4.2, 0.7], [6.2, 0.7], [7.2, 1.1]]), ap: 14};
  return (
    <CameraRig cam={cam} hand={0.45}>
      <Layer d={0.2}>
        <Backdrop stops={[[0, '#2d1b0f'], [55, '#4a2b16'], [100, '#150c07']]} />
        <WallClock x={880} y={420} />
        <PhotoFrame x={240} y={420} w={170} h={120} rot={-2} kind="family" frame="wood" />
        <Pendant x={540} y={640} len={800} r={420} />
      </Layer>
      <Layer d={0.7}>
        <Bust kind="peci" x={90} y={800} w={330} tone="#b58059" cloth="#e5dcc8" light="#ffb868" dim={0.42} ld={0.8} seed={1} />
        <Bust kind="hijab" x={690} y={780} w={340} tone="#b98660" light="#ffb868" dim={0.42} ld={-0.7} seed={2} nod={1} />
        <Bust kind="kid" x={440} y={880} w={220} tone="#bb8a63" cloth="#d8c8a8" light="#ffb868" dim={0.45} seed={3} />
      </Layer>
      <Layer d={1.1}>
        <Portrait who="aziz" x={-130} y={720} w={780} gx={0.3} gy={0.8} eye={0.7} brow={0.4} smile={-0.1} turn={-0.35} ld={0.75} light={0.75} lightColor="#ffb868" rim="#ffb25a" rimSide={1} contrast={0.8} dim={0.2} tilt={-3} />
        <div style={{position: 'absolute', left: -100, top: 1310, width: W + 200, height: 700, background: 'linear-gradient(180deg,#5a3a20,#20120a 55%)', boxShadow: '0 -18px 60px rgba(0,0,0,.5)'}} />
        {[220, 540, 860].map((x, i) => (
          <React.Fragment key={x}>
            <div style={{position: 'absolute', left: x - 120, top: 1330, width: 240, height: 54, borderRadius: '50%', background: 'radial-gradient(ellipse, #efe4cc, #b8a888)', boxShadow: '0 10px 20px rgba(0,0,0,.4)'}} />
            <div style={{position: 'absolute', left: x - 70, top: 1328, width: 140, height: 30, borderRadius: '50%', background: ['#7a3a1a', '#8a6a24', '#5a6a2a'][i], opacity: 0.85}} />
            <Steam x={x} y={1320} seed={i * 0.3} />
          </React.Fragment>
        ))}
      </Layer>
      <Layer d={1.4}>
        <Dust n={36} size={3} speed={12} opacity={0.6} color="#ffd9a0" seed={4} />
      </Layer>
    </CameraRig>
  );
};

const JessicaFamilyShot: React.FC = () => {
  const t = useT();
  const cam = {x: mapT(t, 0, 6.6, -26, 26), y: 0, z: mapT(t, 0, 6.6, 1.1, 1.0), focus: 1, ap: 12};
  return (
    <CameraRig cam={cam} hand={0.45}>
      <Layer d={0.2}>
        <Backdrop stops={[[0, '#b8c3c7'], [55, '#8b9aa0'], [100, '#4b565b']]} />
        <div style={{position: 'absolute', left: -40, top: 260, width: 420, height: 880, background: 'linear-gradient(180deg,#eef4f8,#c9dbe6)', boxShadow: '0 0 200px rgba(220,235,248,.7)'}} />
        <div style={{position: 'absolute', left: 160, top: 260, width: 10, height: 880, background: '#6b777c'}} />
        <Shafts x={180} y={400} angle={50} spread={30} len={1800} count={6} color="#dbe8f2" opacity={0.2} width={190} />
        <Plant x={960} y={1280} s={1.4} color="#27402c" pot="#5a6468" />
      </Layer>
      <Layer d={0.7}>
        <Bust kind="short" x={500} y={800} w={330} tone="#d0a07a" cloth="#51606a" light="#dbe8f2" dim={0.25} ld={-0.7} seed={1} />
        <Bust kind="long" x={80} y={900} w={280} tone="#d6a781" cloth="#8a7a6a" light="#dbe8f2" dim={0.25} ld={-0.7} seed={2} nod={1} />
        <div style={{position: 'absolute', left: -100, top: 1330, width: W + 200, height: 700, background: 'linear-gradient(180deg,#46545a,#1e282c)', borderRadius: '60px 60px 0 0'}} />
      </Layer>
      <Layer d={1.1}>
        <Portrait who="jessica" x={300} y={720} w={820} gx={-0.6} gy={0.1} eye={0.9} brow={-0.35} smile={-0.05} talk={t > 1 && t < 5.4 ? 0.7 : 0.1} turn={0.35} ld={-0.7} light={0.88} lightColor="#dbe8f2" rim="#eaf3fa" rimSide={-1} contrast={0.55} seed={2} />
      </Layer>
      <Layer d={1.4}>
        <Dust n={26} size={2.6} speed={8} opacity={0.5} color="#e8f2fa" seed={5} />
      </Layer>
    </CameraRig>
  );
};

const PhoneShot: React.FC = () => {
  const t = useT();
  const cam = {x: mapT(t, 0, 8, -10, 14), y: mapT(t, 0, 8, 0, -18), z: mapT(t, 0, 8, 1.0, 1.12), focus: 1, ap: 10};
  const words: [string, number, number, number][] = [
    ['Pernikahan?', 90, 500, 0.6],
    ['Keluarga?', 600, 640, 2.2],
    ['Pendidikan anak?', 130, 860, 3.9],
    ['Prinsip?', 620, 420, 5.6],
  ];
  const buzz = t > 0.6 && t < 0.9 ? Math.sin(t * 90) * 3 : 0;
  return (
    <CameraRig cam={cam} hand={0.35}>
      <Layer d={0.25}>
        <Backdrop stops={[[0, '#04070b'], [60, '#0b141e'], [100, '#030508']]} />
        <NightCityWindow x={-30} y={200} w={430} h={740} rain />
      </Layer>
      <Layer d={0.8}>
        {words.map(([w, x, y, t0], i) => {
          const lt = t - t0;
          if (lt < 0) return null;
          const o = ramp(lt, 0, 1) * (1 - ramp(lt, 3.4, 5));
          return (
            <div key={i} style={{position: 'absolute', left: x, top: y - lt * 14 + Math.sin(lt + i) * 6, fontFamily: '"Cormorant Garamond", Georgia, serif', fontStyle: 'italic', fontWeight: 500, fontSize: 84, color: '#cfe3f6', opacity: o * 0.85, textShadow: '0 0 40px rgba(130,180,230,.8)', filter: `blur(${(1 - ramp(lt, 0, 0.8)) * 10 + ramp(lt, 3.4, 5) * 6}px)`}}>
              {w}
            </div>
          );
        })}
      </Layer>
      <Layer d={1}>
        <Portrait who="aziz" x={140} y={760} w={800} gx={0.1} gy={0.9} eye={0.62} brow={0.5} smile={-0.25} ld={0} light={0.78} contrast={0.85} lightColor="#9cc8ff" rim="#5f8fc0" rimSide={-1} rimAmt={0.4} dim={0.3} />
      </Layer>
      <Layer d={1.3}>
        <Glow x={540} y={1580} r={420} color="rgba(170,210,255,.75)" opacity={0.7 + Math.sin(t * 5) * 0.04} />
        <div style={{position: 'absolute', left: 390 + buzz, top: 1480, width: 300, height: 520, borderRadius: 34, background: 'linear-gradient(180deg,#e8f3ff,#a9cdf2)', boxShadow: '0 0 110px rgba(140,190,255,.9)'}}>
          {[0, 1, 2].map((i) => {
            const p = ramp(t, 1 + i * 1.5, 1.6 + i * 1.5);
            return <div key={i} style={{position: 'absolute', left: i % 2 ? 80 : 30, top: 60 + i * 90, width: 190, height: 56, borderRadius: 20, background: i % 2 ? '#6d9fd4' : '#ffffff', opacity: p * 0.9}} />;
          })}
        </div>
      </Layer>
      <Layer d={1.1}>
        <Dust n={30} size={2.4} speed={8} opacity={0.5} color="#b9d6f2" seed={11} />
      </Layer>
    </CameraRig>
  );
};

export const Scene04: React.FC = () => {
  const t = useT();
  const grade = t < 7.6 ? GRADE.amber : t < 14 ? mixGrade(GRADE.amber, GRADE.cool, seg(t, 7, 8.6)) : mixGrade(GRADE.cool, GRADE.night, seg(t, 14, 16));
  return (
    <>
      <Stage grade={grade} ca={0.6} vig={0.45} heart={t > 14 ? 0.5 : 0}>
        <Shot a={0} b={7.9} fo={0.5}>
          <DiningShot />
        </Shot>
        <Shot a={7.3} b={14.4} fi={0.6} fo={0.5}>
          <JessicaFamilyShot />
        </Shot>
        <Shot a={13.8} b={22.6} fi={0.6}>
          <PhoneShot />
        </Shot>
        <LightLeak intensity={0.14 * (t < 8 ? 1 : 0.4)} />
      </Stage>
      <Quote text="Perasaan hari ini tidak selalu menjawab persoalan masa depan." t0={17.2} t1={21.8} y={300} />
      <Subs cues={C4} />
    </>
  );
};

/* ════════════════════ SCENE 05 — KETERIKATAN EMOSIONAL ════════════════════ */
const C5 = narrCues('s05');

const MemEat: React.FC = () => {
  const t = useT();
  const cam = {x: mapT(t, 0, 2.6, -20, 20), y: 0, z: mapT(t, 0, 2.6, 1.0, 1.1), focus: 1, ap: 8};
  return (
    <CameraRig cam={cam} hand={0.4}>
      <Layer d={0.25}>
        <Backdrop stops={[[0, '#2b1a10'], [55, '#59381c'], [100, '#170d07']]} />
        <StringLights x0={-30} x1={1110} y={300} sag={80} n={14} seed={2} />
        <Bokeh n={16} colors={['#ffd27f', '#ffb86e']} area={[-40, 300, 1120, 1000]} minR={30} maxR={90} seed={4} opacity={0.5} />
      </Layer>
      <Layer d={1}>
        <Portrait who="aziz" x={-90} y={640} w={640} gx={0.6} gy={0.45} smile={0.4} eye={0.75} turn={-0.4} ld={0.6} light={0.9} lightColor="#ffcf8a" rim="#ffb25a" rimSide={-1} contrast={0.5} />
        <Portrait who="jessica" x={500} y={650} w={620} gx={-0.6} gy={0.45} smile={0.5} open={0.2} eye={0.75} turn={0.4} ld={-0.5} light={0.9} lightColor="#ffcf8a" rim="#ffc27a" rimSide={1} contrast={0.5} seed={2} />
      </Layer>
      <Layer d={1.3}>
        <div style={{position: 'absolute', left: -100, top: 1400, width: W + 200, height: 600, background: 'linear-gradient(180deg,#6a4423,#25150a)'}} />
        {[300, 780].map((x, i) => (
          <React.Fragment key={x}>
            <div style={{position: 'absolute', left: x - 150, top: 1420, width: 300, height: 70, borderRadius: '50%', background: 'radial-gradient(ellipse,#f1e6cf,#b8a888)'}} />
            <div style={{position: 'absolute', left: x - 90, top: 1424, width: 180, height: 40, borderRadius: '50%', background: i ? '#7a3a1a' : '#8a6a24'}} />
            <Steam x={x} y={1410} seed={i * 0.4} />
          </React.Fragment>
        ))}
      </Layer>
      <Layer d={1.2}><Dust n={30} size={3} speed={10} opacity={0.6} color="#ffe2b0" seed={9} /></Layer>
    </CameraRig>
  );
};

const MemPark: React.FC = () => {
  const t = useT();
  const cam = {x: mapT(t, 0, 2.6, -10, 60), y: 0, z: 1.0, focus: 1, ap: 8};
  const ph = t * 4.6;
  return (
    <CameraRig cam={cam} hand={0.3}>
      <Layer d={0.15}>
        <Backdrop stops={[[0, '#f4c88c'], [45, '#f7d9a6'], [100, '#7a8a52']]} />
        <Sun x={800} y={560} r={70} halo="#ffb25a" />
      </Layer>
      <Layer d={0.5}>
        <TreeLayer trees={[0, 1, 2, 3, 4].map((i) => ({x: i * 300 - 80, y: 1240, s: 1.2 + (i % 2) * 0.4, seed: i}))} color="#223018" leaf="#3b4a2a" rim="#ffe1a0" />
      </Layer>
      <Layer d={0.9}>
        <div style={{position: 'absolute', left: -300, top: 1290, width: W + 800, height: 800, background: 'linear-gradient(180deg,#7e7a3e,#3a3d22)'}} />
        <SVG><path d="M300 1920 L480 1290 L640 1290 L980 1920 Z" fill="#cdb98e" opacity={0.7} /></SVG>
      </Layer>
      <Layer d={1}>
        <Walker who="aziz" x={420} y={1700} h={760} ph={ph} view="back" color="#18232c" rim="#ffd08a" rimSide={1} />
        <Walker who="jessica" x={640} y={1710} h={730} ph={ph + 1.1} view="back" color="#2a2420" rim="#ffd08a" rimSide={1} />
        <div style={{position: 'absolute', left: 330, top: 1690, width: 700, height: 28, background: 'linear-gradient(90deg,rgba(0,0,0,.45),transparent)', transform: 'skewX(-60deg)', filter: 'blur(8px)'}} />
      </Layer>
      <Layer d={1.4}><Dust n={30} size={3} speed={10} opacity={0.7} color="#fff0c4" seed={6} /></Layer>
    </CameraRig>
  );
};

const MemTalk: React.FC = () => {
  const t = useT();
  const cam = {x: mapT(t, 0, 2.6, 20, -20), y: 0, z: mapT(t, 0, 2.6, 1.0, 1.08), focus: 1, ap: 10};
  return (
    <CameraRig cam={cam} hand={0.4}>
      <Layer d={0.3}><CafeBack seed={7} /></Layer>
      <Layer d={1}>
        <Portrait who="jessica" x={-40} y={700} w={640} gx={0.6} gy={0.05} talk={0.6} smile={0.2} eye={0.85} turn={-0.3} ld={0.5} light={0.92} lightColor="#ffcf8a" rim="#ffc27a" rimSide={-1} contrast={0.5} seed={2} />
        <Portrait who="aziz" x={490} y={720} w={620} gx={-0.6} gy={0.05} smile={0.1} eye={0.9} brow={0.1} turn={0.35} ld={-0.5} light={0.92} lightColor="#ffcf8a" rim="#ffb25a" rimSide={1} contrast={0.5} />
      </Layer>
    </CameraRig>
  );
};

const MemLaugh: React.FC = () => {
  const t = useT();
  const cam = {x: mapT(t, 0, 2.6, -16, 16), y: mapT(t, 0, 2.6, 8, -8), z: mapT(t, 0, 2.6, 1.02, 1.12), focus: 1, ap: 12};
  const l = 0.4 + 0.6 * Math.abs(Math.sin(t * 5));
  return (
    <CameraRig cam={cam} hand={0.45}>
      <Layer d={0.3}><EventBGLite /></Layer>
      <Layer d={1}>
        <Portrait who="aziz" x={-60} y={720} w={640} gx={0.5} smile={0.95} open={l * 0.5} eye={0.55} turn={-0.3} ld={0.5} light={0.95} lightColor="#ffd9a0" rim="#ffc27a" rimSide={-1} contrast={0.45} tilt={-2} />
        <Portrait who="jessica" x={470} y={730} w={620} gx={-0.5} smile={1} open={l * 0.55} eye={0.5} turn={0.3} ld={-0.5} light={0.95} lightColor="#ffd9a0" rim="#ffc27a" rimSide={1} contrast={0.45} seed={2} tilt={2} />
      </Layer>
      <Layer d={1.3}><Bokeh n={8} colors={['#ffd9a0']} area={[-50, 1400, 1100, 1900]} minR={40} maxR={100} seed={8} opacity={0.4} /></Layer>
    </CameraRig>
  );
};

export const Scene05: React.FC = () => {
  const t = useT();
  const mem = t >= 3.2 && t < 13.4;
  const grade = t < 3.4 ? GRADE.golden : t < 13.4 ? GRADE.golden : mixGrade(GRADE.golden, GRADE.desat, seg(t, 13.4, 15.5));
  const glow = 0.5 + 0.5 * Math.sin(t * 2);
  return (
    <>
      <Stage grade={grade} ca={mem ? 0.9 : 0.4} vig={0.4}>
        {/* 0–3.4: extreme close-up tangan memegang foto */}
        <Shot a={0} b={3.7} fo={0.5}>
          <CameraRig cam={{x: 0, y: mapT(t, 0, 3.4, 10, -10), z: mapT(t, 0, 3.4, 1.0, 1.14), focus: 1.0, ap: 6}} hand={0.35}>
            <Layer d={0.3}>
              <Backdrop stops={[[0, '#33261b'], [60, '#6b4a2a'], [100, '#1a110a']]} />
              <Glow x={880} y={420} r={800} color="rgba(255,200,130,.5)" />
              <Shafts x={900} y={300} angle={118} spread={34} len={1800} count={6} color="#ffd9a0" opacity={0.25} width={180} />
            </Layer>
            <Layer d={1}>
              <PhotoFrame x={540} y={940} w={640} h={470} rot={-2} kind="couple" frame="polaroid" crease />
              <Hand x={-120} y={1010} w={640} rot={14} />
              <Hand x={560} y={1010} w={640} mirror rot={-14} />
              <div style={{position: 'absolute', left: 220, top: 620, width: 640, height: 470, overflow: 'hidden', transform: 'rotate(-2deg)'}}><Sheen w={640} h={470} t0={0.5} period={3.4} opacity={0.3} /></div>
            </Layer>
            <Layer d={1.4}><Dust n={46} size={3.4} speed={10} opacity={0.8} color="#ffe2b0" seed={3} /></Layer>
          </CameraRig>
        </Shot>

        {/* 3.2–13.4 montase kenangan (disolve + bloom + light leak) */}
        <Shot a={3.2} b={6.0} fi={0.5} fo={0.4}><MemEat /></Shot>
        <Shot a={5.6} b={8.6} fi={0.5} fo={0.4}><MemPark /></Shot>
        <Shot a={8.2} b={11.0} fi={0.5} fo={0.4}><MemTalk /></Shot>
        <Shot a={10.6} b={13.8} fi={0.5} fo={0.6}><MemLaugh /></Shot>

        {/* 13.4–20 kembali ke Aziz yang menatap foto: kenangan memudar menjadi keadaan sekarang */}
        <Shot a={13.2} b={20.6} fi={1.2}>
          <PresentAziz />
        </Shot>
        {mem && <LightLeak intensity={0.35 + 0.15 * glow} colors={['#ffa24a', '#ff6a4a', '#ffe0a0']} />}
        {mem && <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 45%, rgba(255,230,190,.25), transparent 60%)', mixBlendMode: 'screen'}} />}
      </Stage>
      <KeyText lines={['EMOTIONAL', 'ATTACHMENT']} t0={5.4} t1={11.4} y={250} size={112} track={12} glow="rgba(255,190,110,.6)" />
      <Subs cues={C5} />
    </>
  );
};

const PresentAziz: React.FC = () => {
  const t = useT();
  const cam = {x: 0, y: mapT(t, 0, 7.4, 0, -14), z: mapT(t, 0, 7.4, 1.0, 1.1), focus: kf(t, [[0, 1], [2.2, 1], [3.2, 1.5], [5, 1.5], [6.2, 1]]), ap: 18};
  const mem = 1 - ramp(t, 0, 2.6);
  return (
    <CameraRig cam={cam} hand={0.35}>
      <Layer d={0.3}>
        <Backdrop stops={[[0, '#141b22'], [55, '#2a3640'], [100, '#0b0f13']]} />
        <Blinds x={480} y={180} w={760} h={1000} rot={8} skew={-12} color="#b4c8d8" opacity={0.2} />
        <Fog color="#7f9db3" opacity={0.14} y={1000} h={800} speed={8} />
      </Layer>
      <Layer d={1}>
        <Portrait who="aziz" x={-110} y={300} w={1300} gx={0.0} gy={0.85} eye={0.72} brow={0.4} smile={-0.12} ld={0.8} light={0.7} contrast={0.85} lightColor="#c9dcee" rim="#9bb8d0" rimSide={-1} rimAmt={0.55} dim={0.12} />
        {/* benang cahaya keterikatan: dari dada Aziz ke foto */}
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', mixBlendMode: 'screen'}}>
          <path d={`M470 1640 C ${300 + Math.sin(t) * 50} 1500 ${800 - Math.sin(t * 1.2) * 50} 1560 600 1480`} fill="none" stroke="#ffcf8a" strokeWidth={3} opacity={0.5 + 0.3 * Math.sin(t * 2)} style={{filter: 'blur(1.4px) drop-shadow(0 0 12px #ffb25a)'}} />
        </svg>
      </Layer>
      <Layer d={1.5}>
        <PhotoFrame x={540} y={1580} w={420} h={300} rot={-3} kind="couple" frame="polaroid" crease />
        <Hand x={60} y={1440} w={480} rot={8} />
        <Hand x={540} y={1440} w={480} mirror rot={-8} />
      </Layer>
      {/* kenangan melebur (double exposure) */}
      <Layer d={0.6} blend="screen" opacity={mem * 0.55}>
        <div style={{position: 'absolute', inset: 0, filter: 'blur(3px)'}}>
          <Portrait who="jessica" x={420} y={500} w={760} smile={0.8} eye={0.7} ld={-0.5} light={1} lightColor="#ffd9a0" rim="#ffd9a0" rimSide={1} />
        </div>
      </Layer>
      <Layer d={1.2}><Dust n={34} size={2.6} speed={8} opacity={0.55} color="#cfe0ef" seed={7} /></Layer>
    </CameraRig>
  );
};

/* ════════════════════ SCENE 06 — KONFLIK DI DALAM DIRI ════════════════════ */
const C6 = narrCues('s06');

const MirrorShot: React.FC = () => {
  const t = useT();
  const beat = heartbeat(t, 66);
  const split = 40 + 36 * Math.sin(t * 0.8) + beat * 10;
  const cam = {x: mapT(t, 0, 7.6, 0, 10), y: 0, z: mapT(t, 0, 7.6, 1.0, 1.14), focus: 0.7, ap: 14};
  return (
    <CameraRig cam={cam} hand={0.3}>
      <Layer d={0.25}>
        <Backdrop stops={[[0, '#0d141b'], [60, '#18232d'], [100, '#070b0f']]} />
        <Blinds x={-120} y={100} w={700} h={1300} rot={-6} skew={-14} color="#9fb8cf" opacity={0.2} pitch={80} thick={30} />
        <LampGlow x={950} y={500} r={200} color="#ffb35e" />
      </Layer>
      <Layer d={0.7}>
        {/* cermin berdiri */}
        <div style={{position: 'absolute', left: 170, top: 280, width: 740, height: 1290, borderRadius: 46, background: '#24160d', boxShadow: '0 40px 90px rgba(0,0,0,.6), inset 0 0 0 2px rgba(255,255,255,.05)'}} />
        <div style={{position: 'absolute', left: 206, top: 316, width: 668, height: 1218, borderRadius: 24, overflow: 'hidden', background: 'linear-gradient(180deg,#26343f,#101820)'}}>
          {/* pantulan: Aziz sekarang (terbalik kiri-kanan) */}
          <Portrait who="aziz" mirror x={-70} y={290} w={800} gx={0.2} gy={0.1} eye={0.8} brow={0.5} smile={-0.2} ld={0.7} light={0.7} contrast={0.85} lightColor="#a9c4dc" rim="#7fa0be" rimSide={1} rimAmt={0.45} dim={0.25} />
          {/* bayangan diri yang dulu: koko & peci, bergeser menjauh */}
          <div style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: 0.38, filter: 'blur(1.5px) sepia(.6)', transform: `translateX(${-split}px)`}}>
            <Portrait who="aziz" young mirror x={-70} y={290} w={800} gx={-0.4} gy={0.1} eye={0.9} brow={-0.2} smile={0.1} ld={0.7} light={0.9} contrast={0.6} lightColor="#ffc27a" rim="#ffb25a" rimSide={1} />
          </div>
          <div style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: 0.22, filter: 'blur(2px)', transform: `translateX(${split}px)`}}>
            <Portrait who="aziz" mirror x={-70} y={290} w={800} gx={0.6} gy={0.2} eye={0.5} brow={0.7} smile={-0.4} ld={0.7} light={0.5} contrast={1} lightColor="#8fb5da" rim="#6f99c2" rimSide={1} />
          </div>
          <Sheen w={668} h={1218} t0={1} period={6} opacity={0.18} />
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,.07), transparent 35%, transparent 70%, rgba(255,255,255,.05))'}} />
        </div>
      </Layer>
      <Layer d={1.2}><Dust n={30} size={2.4} speed={8} opacity={0.5} color="#b9d0e6" seed={12} /></Layer>
    </CameraRig>
  );
};

const FamilyPhotoShot: React.FC = () => {
  const t = useT();
  const cam = {x: 0, y: 0, z: mapT(t, 0, 4.7, 1.0, 1.22), focus: 1, ap: 8};
  return (
    <CameraRig cam={cam} hand={0.25}>
      <Layer d={0.3}>
        <Backdrop stops={[[0, '#1a110a'], [60, '#3a2414'], [100, '#0e0805']]} />
        <Glow x={900} y={380} r={700} color="rgba(255,190,110,.45)" />
        <div style={{position: 'absolute', left: -100, top: 1300, width: W + 200, height: 700, background: 'linear-gradient(180deg,#4a2f1a,#1a0f08)'}} />
      </Layer>
      <Layer d={1}>
        <PhotoFrame x={540} y={900} w={760} h={560} rot={-2} kind="young" frame="polaroid" crease />
        <div style={{position: 'absolute', left: 150, top: 620, width: 760, height: 560, overflow: 'hidden', transform: 'rotate(-2deg)'}}><Sheen w={760} h={560} t0={0.6} period={4} opacity={0.28} /></div>
      </Layer>
      <Layer d={1.4}><Dust n={46} size={3.4} speed={9} opacity={0.8} color="#ffe2b0" seed={5} /></Layer>
    </CameraRig>
  );
};

/** Buku catatan lama: halaman kiri (dulu, hangat) vs kanan (sekarang, dingin) + halaman berbalik. */
const NotebookShot: React.FC = () => {
  const t = useT();
  const cam = {x: 0, y: mapT(t, 0, 11, 40, -20), z: mapT(t, 0, 11, 1.0, 1.28), focus: 1, ap: 8};
  const flip = seg(t, 3.4, 4.6);
  const beat = heartbeat(t, 70);
  const lines = (n: number, seed: number) =>
    Array.from({length: n}).map((_, i) => (
      <div key={i} style={{position: 'absolute', left: 40, top: 130 + i * 52, width: 380 - hash(i * 3 + seed) * 120, height: 3, background: 'rgba(60,40,25,.45)', transform: `rotate(${(hash(i + seed) - 0.5) * 0.8}deg)`}} />
    ));
  return (
    <CameraRig cam={cam} hand={0.25}>
      <Layer d={0.3}>
        <Backdrop stops={[[0, '#10151a'], [60, '#1b242c'], [100, '#07090c']]} />
        <Blinds x={500} y={60} w={900} h={900} rot={6} skew={-12} color="#a9c0d4" opacity={0.18} />
      </Layer>
      <Layer d={1}>
        <div style={{position: 'absolute', left: 40, top: 520, width: 1000, height: 760, background: '#2a1a10', borderRadius: 14, boxShadow: '0 40px 90px rgba(0,0,0,.65)'}} />
        <div style={{position: 'absolute', left: 60, top: 540, width: 480, height: 720, background: 'linear-gradient(90deg,#e9d9b6,#efe2c2)', borderRadius: '8px 0 0 8px', boxShadow: 'inset -30px 0 40px rgba(80,50,20,.25)'}}>
          {lines(11, 1)}
          <Ink text="dulu" t0={1} size={92} style={{position: 'absolute', left: 40, top: 24, color: '#6b3f1c'}} />
          <Ink text="yang kupegang erat" t0={2.2} size={54} style={{position: 'absolute', left: 50, top: 330, color: '#5a3a1e'}} />
        </div>
        <div style={{position: 'absolute', left: 540, top: 540, width: 480, height: 720, background: 'linear-gradient(90deg,#d6d8d0,#e4e4da)', borderRadius: '0 8px 8px 0', boxShadow: 'inset 30px 0 40px rgba(40,50,60,.25)'}}>
          {lines(11, 7)}
          <Ink text="sekarang" t0={1.6} size={92} style={{position: 'absolute', left: 70, top: 24, color: '#2e4a63'}} />
          <Ink text="aku siapa?" t0={3.0} size={58} style={{position: 'absolute', left: 80, top: 330, color: '#2a4157'}} />
          {/* coretan */}
          <svg width={480} height={720} style={{position: 'absolute', left: 0, top: 0}}>
            <path d="M70 560 C150 530 230 590 330 550 S430 580 440 560" fill="none" stroke="#2a4157" strokeWidth={3} opacity={0.6} strokeDasharray="600" strokeDashoffset={600 - 600 * ramp(t, 4, 6)} />
            <path d="M70 600 C150 580 240 630 330 590" fill="none" stroke="#2a4157" strokeWidth={3} opacity={0.45} strokeDasharray="500" strokeDashoffset={500 - 500 * ramp(t, 5, 7)} />
          </svg>
        </div>
        {/* halaman berbalik */}
        <div style={{position: 'absolute', left: 540, top: 540, width: 480, height: 720, transformOrigin: '0 50%', transform: `perspective(1800px) rotateY(${-flip * 170}deg)`, background: 'linear-gradient(90deg,#d9c9a4,#f0e3c4)', backfaceVisibility: 'hidden', opacity: flip > 0 && flip < 1 ? 1 : 0, boxShadow: '0 0 40px rgba(0,0,0,.4)'}} />
        {/* pemisah dulu/sekarang: warna benturan */}
        <div style={{position: 'absolute', left: 60, top: 540, width: 480, height: 720, background: '#ff9a3a', mixBlendMode: 'soft-light', opacity: 0.35 + beat * 0.12}} />
        <div style={{position: 'absolute', left: 540, top: 540, width: 480, height: 720, background: '#4c86b8', mixBlendMode: 'soft-light', opacity: 0.4 + beat * 0.12}} />
        <div style={{position: 'absolute', left: 536, top: 540, width: 8, height: 720, background: 'linear-gradient(180deg,transparent,rgba(255,255,255,.7),transparent)', filter: 'blur(3px)', opacity: 0.4 + beat * 0.5}} />
      </Layer>
      <Layer d={1.4}><Dust n={40} size={3} speed={9} opacity={0.7} color="#d9e6f2" seed={9} /></Layer>
    </CameraRig>
  );
};

export const Scene06: React.FC = () => {
  const t = useT();
  const beat = heartbeat(t, 66);
  const pulse = t < 7.8 ? 0.6 + 0.6 * beat : 0.25;
  const glitch = t < 7.6 ? (hash(Math.floor(t * 10)) > 0.86 ? 26 : 0) + beat * 6 : t > 12.4 && t < 18.4 ? (hash(Math.floor(t * 12)) > 0.9 ? 22 : 0) : 0;
  return (
    <>
      <Stage grade={GRADE.cool} ca={1.1 + pulse * 1.4} glitch={glitch} heart={0.8} vig={0.5}>
        <Shot a={0} b={7.9}><MirrorShot /></Shot>
        <Shot a={7.5} b={12.2} fi={0.2}><FamilyPhotoShot /></Shot>
        <Shot a={11.8} b={23.6} fi={0.5}><NotebookShot /></Shot>
        <FlashAt at={[7.5, 11.8]} peak={0.5} dur={0.18} />
      </Stage>
      <KeyText lines={['COGNITIVE', 'DISSONANCE']} t0={12.6} t1={18.2} y={250} size={108} track={10} glow="rgba(110,170,230,.6)" glitch={1} />
      <Quote text="Ketika apa yang kita yakini berbenturan dengan apa yang kita jalani." t0={18.6} t1={22.9} y={300} />
      <Subs cues={C6} />
    </>
  );
};
