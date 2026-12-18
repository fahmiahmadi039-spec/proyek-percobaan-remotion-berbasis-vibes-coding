import React from 'react';
import {CameraRig, GRADE, H, Layer, Shot, Stage, W, clamp, easeIO, hash, kf, lerp, mapT, mixGrade, ramp, seg, useT} from '../lib/core';
import {Backdrop, Blinds, Glow, LampGlow, LocationArt, PhotoFrame, Pendant, SVG} from '../lib/art';
import {Bokeh, Dust, Fog, LightLeak, Sheen} from '../lib/fx';
import {Bust, Portrait, Walker} from '../lib/people';
import {Ink, KeyText, Subs, fit, chunkify} from '../lib/text';
import {CafeBack, FlashAt, narrCues} from './common';
import {DIALOG} from '../story';

/* ════════════════════ SCENE 07 — TERJEBAK DALAM MASA LALU ════════════════════ */
const C7 = narrCues('s07');
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const CalendarPage: React.FC<{i: number}> = ({i}) => (
  <div style={{position: 'absolute', inset: 0, background: '#f1e8d4', fontFamily: 'Montserrat, sans-serif'}}>
    <div style={{height: 150, background: i % 3 === 2 ? '#9b3b2e' : '#b3452f', color: '#fbf0dc', fontWeight: 800, fontSize: 60, letterSpacing: 6, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{BULAN[((i % 12) + 12) % 12].toUpperCase()}</div>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 0, padding: '26px 26px', color: '#3a3026', fontWeight: 600, fontSize: 34}}>
      {Array.from({length: 35}).map((_, d) => (
        <div key={d} style={{height: 92, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: d < 30 ? 1 : 0.25}}>
          {(d % 30) + 1}
        </div>
      ))}
    </div>
  </div>
);

const CalendarShot: React.FC = () => {
  const t = useT();
  // flip makin cepat lalu melambat (time-lapse)
  const total = 4.4;
  const rate = kf(t, [[0, 1.2], [1.6, 4.5], [3.0, 5], [4.4, 1.5]], easeIO);
  const prog = kf(t, [[0, 0], [1.6, 2.2], [3.0, 9.0], [4.4, 11.4]], easeIO);
  const idx = Math.floor(prog);
  const fr = prog - idx;
  const cam = {x: 0, y: 0, z: mapT(t, 0, total, 1.0, 1.12), focus: 1, ap: 8};
  const flip = Math.pow(fr, 1.8);
  return (
    <CameraRig cam={cam} hand={0.2}>
      <Layer d={0.3}>
        <Backdrop stops={[[0, '#2a1a10'], [60, '#4a2c18'], [100, '#120a06']]} />
        <LampGlow x={160} y={380} r={300} />
        <Bokeh n={12} colors={['#ffc27a', '#ffd9a0']} minR={30} maxR={90} seed={3} opacity={0.45} />
      </Layer>
      <Layer d={1}>
        <div style={{position: 'absolute', left: 190, top: 520, width: 700, height: 920, boxShadow: '0 40px 90px rgba(0,0,0,.6)', background: '#d8c9a6'}}>
          <CalendarPage i={idx + 1} />
          <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 0', transform: `perspective(1600px) rotateX(${flip * 175}deg)`, backfaceVisibility: 'hidden', opacity: flip < 0.96 ? 1 : 0}}>
            <CalendarPage i={idx} />
            <div style={{position: 'absolute', inset: 0, background: '#000', opacity: Math.sin(flip * Math.PI) * 0.45}} />
          </div>
        </div>
        <div style={{position: 'absolute', left: 520, top: 500, width: 40, height: 40, borderRadius: '50%', background: '#2a1a10', boxShadow: 'inset 0 0 0 6px #5a3a22'}} />
      </Layer>
      <Layer d={1.4}><Dust n={30} size={2.8} speed={9} opacity={0.6} color="#ffe2b0" seed={2} /></Layer>
    </CameraRig>
  );
};

const PhotosShot: React.FC = () => {
  const t = useT();
  const kinds: ('couple' | 'young' | 'family')[] = ['couple', 'young', 'family', 'couple', 'family', 'couple', 'young', 'couple'];
  const cam = {x: mapT(t, 0, 3.8, 20, -20), y: mapT(t, 0, 3.8, 0, -20), z: mapT(t, 0, 3.8, 1.0, 1.1), focus: 1, ap: 16};
  return (
    <CameraRig cam={cam} hand={0.25}>
      <Layer d={0.3}>
        <Backdrop stops={[[0, '#16110d'], [60, '#2a1e14'], [100, '#0a0705']]} />
        <Glow x={540} y={700} r={820} color="rgba(255,190,120,.28)" />
      </Layer>
      {[0.55, 1, 1.5].map((d, li) => (
        <Layer key={d} d={d}>
          {kinds.map((k, i) => {
            if (i % 3 !== li) return null;
            const x = 140 + hash(i * 3.1) * 800 + Math.sin(t * 0.6 + i) * 24;
            const y = 360 + ((hash(i * 5.3) * 1300 + t * (28 + li * 22)) % 1400);
            return <PhotoFrame key={i} x={x} y={y} w={260 + li * 80} h={190 + li * 60} rot={(hash(i) - 0.5) * 34 + Math.sin(t * 0.5 + i) * 4} kind={k} frame="polaroid" opacity={0.92} />;
          })}
        </Layer>
      ))}
      <Layer d={1.2}><Dust n={34} size={3} speed={-8} opacity={0.6} color="#ffe2b0" seed={5} /></Layer>
    </CameraRig>
  );
};

const ChatShot: React.FC = () => {
  const t = useT();
  const cam = {x: 0, y: 0, z: mapT(t, 0, 3.4, 1.0, 1.08), focus: 1, ap: 6};
  const scroll = t * 70;
  return (
    <CameraRig cam={cam} hand={0.2}>
      <Layer d={0.3}>
        <Backdrop stops={[[0, '#070b10'], [100, '#0d151d']]} />
        <Glow x={540} y={900} r={900} color="rgba(120,170,225,.25)" />
      </Layer>
      <Layer d={1}>
        <div style={{position: 'absolute', left: 150, top: 260, width: 780, height: 1400, borderRadius: 60, background: '#0b1218', boxShadow: '0 0 140px rgba(120,170,230,.45), inset 0 0 0 5px #1e2a35', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: -scroll % 150 - 150, height: 2000}}>
            {Array.from({length: 18}).map((_, i) => {
              const me = i % 3 !== 1;
              const w = 260 + hash(i * 2.1 + Math.floor(scroll / 150)) * 280;
              return (
                <div key={i} style={{position: 'absolute', top: i * 150, left: me ? 780 - 60 - w : 60, width: w, height: 84, borderRadius: 30, background: me ? 'linear-gradient(135deg,#3f78b8,#5c96d6)' : '#27323d', opacity: 0.92}}>
                  <div style={{position: 'absolute', left: 26, top: 28, width: w - 90, height: 10, borderRadius: 5, background: 'rgba(255,255,255,.55)'}} />
                  <div style={{position: 'absolute', left: 26, top: 48, width: (w - 90) * 0.6, height: 10, borderRadius: 5, background: 'rgba(255,255,255,.35)'}} />
                </div>
              );
            })}
          </div>
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#0b1218 0%,transparent 14%,transparent 84%,#0b1218 100%)'}} />
        </div>
      </Layer>
      <Layer d={1.3}><Dust n={26} size={2.4} speed={7} opacity={0.5} color="#b9d6f2" seed={4} /></Layer>
    </CameraRig>
  );
};

/** Match cut: polaroid lokasi pertama bertemu membesar sampai persis mengisi layar, lalu sambung ke lokasi yang sama hari ini. */
const MatchCutShot: React.FC = () => {
  const t = useT();
  const s = kf(t, [[0, 1], [2.4, 1.18], [3.9, 3.0]], easeIO);
  const swap = t >= 3.9;
  // lokasi sekarang: Aziz berjalan melewati tempat itu
  const lt = t - 3.9;
  const walkX = mapT(lt, 0, 6.6, -160, 1240, (x) => x);
  const camX = mapT(lt, 0, 6.6, -30, 110, (x) => x);
  return (
    <>
      {!swap && (
        <CameraRig cam={{x: 0, y: 0, z: 1, focus: 1, ap: 8}} hand={0.2}>
          <Layer d={0.3}>
            <Backdrop stops={[[0, '#1a110a'], [60, '#33200f'], [100, '#0a0604']]} />
            <Glow x={540} y={900} r={900} color="rgba(255,190,120,.3)" />
          </Layer>
          <Layer d={1}>
            <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '540px 960px', transform: `scale(${s}) rotate(${(1 - ramp(t, 0, 3.9)) * -2}deg)`}}>
              <div style={{position: 'absolute', left: 184, top: 604, width: 712, height: 712 + 92, background: '#ece4d2', boxShadow: '0 30px 80px rgba(0,0,0,.6)'}} />
              <div style={{position: 'absolute', left: 220, top: 640, width: 640, height: 640, overflow: 'hidden'}}>
                <div style={{transformOrigin: '0 0', transform: `scale(${640 / 900})`}}>
                  <LocationArt tod={0} />
                </div>
                <div style={{position: 'absolute', inset: 0, background: '#e6a050', opacity: 0.18, mixBlendMode: 'soft-light'}} />
              </div>
            </div>
          </Layer>
          <Layer d={1.4}><Dust n={30} size={3} speed={8} opacity={0.7} color="#ffe2b0" seed={8} /></Layer>
        </CameraRig>
      )}
      {swap && (
        <CameraRig cam={{x: camX, y: 0, z: 1, focus: 1, ap: 5}} hand={0.35}>
          <Layer d={0.8}>
            <div style={{position: 'absolute', left: -420, top: 0, width: 1920, height: 1920, transformOrigin: '0 0'}}>
              <div style={{transformOrigin: '0 0', transform: `scale(${1920 / 900})`}}>
                <LocationArt tod={1} />
              </div>
            </div>
          </Layer>
          <Layer d={0.9}>
            <Fog color="#9db2c4" opacity={0.2} y={1250} h={500} speed={7} />
          </Layer>
          <Layer d={1}>
            <Walker who="aziz" x={walkX} y={1830} h={1000} ph={lt * 4.8} view="side" color="#0c1218" rim="#ffc27a" rimSide={1} rimAmt={0.6} />
          </Layer>
          <Layer d={1.3}><Dust n={34} size={3} speed={8} opacity={0.5} color="#e8d9c0" seed={9} /></Layer>
        </CameraRig>
      )}
    </>
  );
};

export const Scene07: React.FC = () => {
  const t = useT();
  const grade = t < 7.8 ? mixGrade(GRADE.amber, GRADE.desat, seg(t, 0, 7.8)) : t < 14.5 ? GRADE.cool : mixGrade(GRADE.cool, GRADE.desat, seg(t, 14.5, 17));
  return (
    <>
      <Stage grade={t < 14.55 ? grade : GRADE.desat} ca={0.6} vig={0.48} heart={0.2}>
        <Shot a={0} b={4.6} fo={0.4}><CalendarShot /></Shot>
        <Shot a={4.2} b={8.2} fi={0.4} fo={0.4}><PhotosShot /></Shot>
        <Shot a={7.8} b={11.2} fi={0.4} fo={0.4}><ChatShot /></Shot>
        <Shot a={10.8} b={21.6} fi={0.4}><MatchCutShot /></Shot>
        {t < 14.5 && <LightLeak intensity={0.18} />}
      </Stage>
      <FlashAt at={[14.7]} dur={0.25} peak={0.5} />
      <KeyText lines={['SUNK COST', 'EFFECT']} t0={8.6} t1={14.2} y={250} size={112} track={12} glow="rgba(255,190,110,.5)" />
      <Subs cues={C7} />
    </>
  );
};

/* ════════════════════ SCENE 08 — MASA DEPAN YANG BELUM PASTI ════════════════════ */
const C8 = narrCues('s08');

export const Scene08: React.FC = () => {
  const t = useT();
  const z = mapT(t, 0, 19.4, 1.0, 1.13);
  const cam = {x: mapT(t, 0, 19.4, 0, 0), y: mapT(t, 0, 19.4, 0, 90), z, focus: kf(t, [[0, 1], [10, 1], [12, 1.35], [17, 1.35], [19.4, 1.0]]), ap: 12};
  const words = ['Pernikahan.', 'Keluarga.', 'Keyakinan.', 'Anak.', 'Masa depan.'];
  return (
    <>
      <Stage grade={GRADE.cool} ca={0.5} vig={0.5} heart={0.08}>
        <CameraRig cam={cam} hand={0.15}>
          <Layer d={0.3}>
            <CafeBack cool rain seed={5} />
          </Layer>
          <Layer d={1}>
            <Portrait who="aziz" x={-60} y={640} w={580} gx={0.75} gy={0.25} eye={0.85} brow={0.35} smile={-0.12} turn={-0.45} ld={-0.7} light={0.78} lightColor="#bcd4ea" rim="#d9ebf8" rimSide={1} rimAmt={0.6} contrast={0.8} dim={0.08} />
            <Portrait who="jessica" x={560} y={650} w={560} gx={-0.75} gy={0.25} eye={0.85} brow={-0.2} smile={-0.1} turn={0.45} ld={-0.7} light={0.78} lightColor="#bcd4ea" rim="#d9ebf8" rimSide={1} rimAmt={0.55} contrast={0.8} dim={0.08} seed={2} />
          </Layer>
          <Layer d={1.35}>
            {/* meja + buku catatan di antara mereka */}
            <div style={{position: 'absolute', left: -200, top: 1450, width: W + 400, height: 700, background: 'linear-gradient(180deg,#3b2a1c,#120b07 60%)', boxShadow: '0 -20px 60px rgba(0,0,0,.5)'}} />
            <div style={{position: 'absolute', left: 250, top: 1480, width: 580, height: 420, background: 'linear-gradient(180deg,#eee3c8,#d9ccaa)', transform: 'perspective(900px) rotateX(52deg)', boxShadow: '0 30px 60px rgba(0,0,0,.5)'}}>
              <div style={{position: 'absolute', left: 288, top: 0, width: 4, height: '100%', background: 'rgba(80,60,30,.4)'}} />
              {words.map((w, i) => (
                <Ink key={w} text={w} t0={2 + i * 2.4} dur={1.3} size={46} style={{position: 'absolute', left: i % 2 ? 320 : 36, top: 26 + (i % 2 ? (i - 1) * 40 : i * 40) + (i === 4 ? 40 : 0), color: '#2d241a'}} />
              ))}
            </div>
            <div style={{position: 'absolute', left: 320, top: 1500, width: 440, height: 36, background: 'radial-gradient(closest-side, rgba(255,214,150,.4), transparent)'}} />
            {/* dua cangkir */}
            {[150, 930].map((x, i) => (
              <div key={x} style={{position: 'absolute', left: x - 60, top: 1500, width: 120, height: 80, borderRadius: '0 0 50px 50px', background: 'linear-gradient(180deg,#e9e1d0,#b8ad98)', boxShadow: '0 14px 20px rgba(0,0,0,.5)'}} />
            ))}
          </Layer>
          <Layer d={1.2}><Dust n={30} size={2.4} speed={7} opacity={0.45} color="#cfe0f0" seed={6} /></Layer>
        </CameraRig>
      </Stage>
      <Subs cues={C8} />
    </>
  );
};

/* ════════════════════ SCENE 09 — PERCAKAPAN YANG MENGUBAH SEGALANYA ════════════════════ */
const lenJ = DIALOG.jessica.length;
const lenA = DIALOG.aziz.length;
const lenN = DIALOG.narr.length;
const T9 = 18.8;
const WIN9: [number, number] = [0.8, 19.6];
const dJ = (T9 * lenJ) / (lenJ + lenA + lenN);
const dA = (T9 * lenA) / (lenJ + lenA + lenN);
const tJ1 = WIN9[0] + dJ;
const tA1 = tJ1 + dA;
const CUES9 = [
  ...fit(chunkify([DIALOG.jessica], 64), WIN9[0], tJ1 - 0.05, 'JESSICA'),
  ...fit(chunkify([DIALOG.aziz], 64), tJ1 + 0.05, tA1 - 0.05, 'AZIZ'),
  ...fit(chunkify([DIALOG.narr], 64), tA1 + 0.05, WIN9[1]),
];
export const S09_TIMES = {tJ1, tA1};

const OTS: React.FC<{who: 'aziz' | 'jessica'}> = ({who}) => {
  const t = useT();
  const isJ = who === 'jessica';
  // kamera statis: hanya napas halus. Rack focus dari bahu depan ke wajah
  const focus = kf(t, [[0, 1.55], [0.9, 1.0]]);
  const cam = {x: 0, y: 0, z: mapT(t, 0, 9, 1.0, 1.03), focus, ap: 22};
  return (
    <CameraRig cam={cam}>
      <Layer d={0.3}><CafeBack cool rain seed={isJ ? 5 : 8} pendants={false} /></Layer>
      <Layer d={1}>
        <Portrait
          who={who}
          x={isJ ? 10 : -30}
          y={250}
          w={1180}
          gx={isJ ? -0.45 : 0.45}
          gy={0.05}
          talk={0.85}
          smile={isJ ? -0.05 : -0.1}
          eye={0.88}
          brow={isJ ? -0.3 : 0.3}
          turn={isJ ? 0.2 : -0.2}
          ld={-0.7}
          light={0.82}
          lightColor="#c3d8ec"
          rim="#dcecf8"
          rimSide={isJ ? 1 : -1}
          rimAmt={0.55}
          contrast={0.8}
          seed={isJ ? 2 : 0}
        />
      </Layer>
      <Layer d={1.55}>
        {/* bahu lawan bicara (over-the-shoulder), blur oleh rack focus */}
        <Bust kind={isJ ? 'short' : 'long'} x={isJ ? -330 : 640} y={1180} w={800} tone={isJ ? '#b4845c' : '#d6a781'} cloth={isJ ? '#26343e' : '#cdbd9f'} light="#bcd4ea" dim={0.75} ld={-0.7} mirror={!isJ} />
      </Layer>
      <Layer d={1.2}><Dust n={24} size={2.4} speed={6} opacity={0.4} color="#cfe0f0" seed={4} /></Layer>
    </CameraRig>
  );
};

export const Scene09: React.FC = () => {
  const t = useT();
  return (
    <>
      <Stage grade={GRADE.cool} ca={0.35} vig={0.55} heart={0.05}>
        <Shot a={0} b={WIN9[0] + 0.2}>
          <CameraRig cam={{z: 1.0, focus: 1, ap: 0}}>
            <Layer d={0.3}><CafeBack cool rain seed={5} /></Layer>
          </CameraRig>
        </Shot>
        <Shot a={0.8} b={tJ1} fi={0.3}><OTS who="jessica" /></Shot>
        <Shot a={tJ1} b={tA1}><OTS who="aziz" /></Shot>
        <Shot a={tA1} b={20.6} fi={0.4}>
          <WideTwoShot />
        </Shot>
      </Stage>
      <Subs cues={CUES9} />
    </>
  );
};

const WideTwoShot: React.FC = () => {
  const t = useT();
  const cam = {x: 0, y: mapT(t, 0, 3.6, 40, 0), z: mapT(t, 0, 3.6, 1.14, 1.0), focus: 1, ap: 8};
  return (
    <CameraRig cam={cam} hand={0.1}>
      <Layer d={0.3}><CafeBack cool rain seed={5} /></Layer>
      <Layer d={1}>
        <Portrait who="aziz" x={-150} y={620} w={620} gx={0.2} gy={0.3} eye={0.85} brow={0.2} smile={0.0} turn={-0.45} ld={-0.7} light={0.78} lightColor="#bcd4ea" rim="#d9ebf8" rimSide={1} rimAmt={0.6} contrast={0.8} />
        <Portrait who="jessica" x={610} y={630} w={600} gx={-0.2} gy={0.3} eye={0.85} brow={-0.1} smile={0.05} turn={0.45} ld={-0.7} light={0.78} lightColor="#bcd4ea" rim="#d9ebf8" rimSide={1} rimAmt={0.55} contrast={0.8} seed={2} />
        <div style={{position: 'absolute', left: -200, top: 1450, width: W + 400, height: 700, background: 'linear-gradient(180deg,#3b2a1c,#120b07 60%)'}} />
      </Layer>
    </CameraRig>
  );
};
