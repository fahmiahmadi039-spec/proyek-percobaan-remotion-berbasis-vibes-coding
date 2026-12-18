import React from 'react';
import {COL, CameraRig, GRADE, H, Layer, Shot, Stage, W, clamp, easeIO, hash, kf, lerp, mapT, mixGrade, ramp, seg, useT, vnoise, rgba, heartbeat} from '../lib/core';
import {Backdrop, Bench, Fronds, Glow, LampGlow, PhotoFrame, Skyline, StringLights, Sun, Tree, TreeLayer, Blinds, SVG, Plant} from '../lib/art';
import {Dust, Fog, Flare, LightLeak, Shafts, Bokeh} from '../lib/fx';
import {Bust, Hand, Portrait, Walker} from '../lib/people';
import {KeyText, Quote, Subs, fit} from '../lib/text';
import {CafeBack, FlashAt, NightCityWindow, narrCues} from './common';
import {OPEN_LINE} from '../story';

/* ════════════════════ SCENE 01 — THE HOOK ════════════════════ */
const C1 = narrCues('s01');
const OPEN_CUE = fit([OPEN_LINE], 0.7, 3.1);

const FaceCU: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const lt = t - t0;
  // arah pandang: foto di tangan → jendela
  const gx = kf(lt, [[0, 0.1], [7.5, 0.1], [9, -0.85], [14, -0.9]]);
  const gy = kf(lt, [[0, 0.85], [7.5, 0.85], [9, -0.1], [14, -0.12]]);
  const eye = kf(lt, [[0, 0.78], [8, 0.78], [10, 0.92]]);
  return (
    <Portrait
      who="aziz"
      x={-170}
      y={170}
      w={1420}
      gx={gx}
      gy={gy}
      eye={eye}
      brow={0.35}
      smile={-0.15}
      ld={0.95}
      light={0.62}
      contrast={1}
      lightColor="#a9cdee"
      rim="#7fb0d8"
      rimSide={-1}
      rimAmt={0.6}
      dim={0.18}
      tilt={-2}
    />
  );
};

export const Scene01: React.FC = () => {
  const t = useT();
  const first = t >= 2 && t < 4;
  const second = t >= 10;
  const inFace = first || second;
  const lt = t < 10 ? t - 2 : t - 10;
  // dolly-in lambat + rack focus ke foto lalu kembali ke wajah
  const z = t < 4 ? mapT(t, 2, 4, 1.02, 1.07) : mapT(t, 10, 25, 1.06, 1.16);
  const focus = t < 4 ? 1 : kf(t, [[10, 1], [12.2, 1], [13.3, 1.5], [15, 1.5], [16.2, 1], [25, 1]]);
  const photoFocusMode = t >= 10;
  const cam = {x: vnoise(t * 0.4, 3) * 6, y: 14 + (t - 2) * -0.4, z, focus: photoFocusMode ? focus : 1, ap: t < 4 ? 0 : 26};
  const jess = ramp(t, 13.2, 17.5) * (1 - ramp(t, 22.5, 25));
  const heart = t >= 2 && t < 10 ? 0.7 : 0.35;
  const grade = t >= 4 && t < 10 ? mixGrade(GRADE.cool, GRADE.amber, 0.5 + 0.5 * Math.sin(t * 3)) : GRADE.night;

  return (
    <>
      <Stage grade={t >= 4 && t < 6 ? GRADE.amber : t >= 6 && t < 8 ? GRADE.golden : grade} ca={t >= 2 ? 0.9 : 0} heart={heart} vig={0.5} bg="#000">
        {/* 0–2s: layar hitam. Hanya suara. */}
        {inFace && (
          <CameraRig cam={cam} hand={0.7}>
            <Layer d={0.25}>
              <Backdrop stops={[[0, '#05080d'], [50, '#0e1823'], [100, '#04060a']]} />
              <NightCityWindow x={-60} y={160} w={420} h={720} rain />
            </Layer>
            <Layer d={0.55}>
              <Shafts x={150} y={430} angle={40} spread={28} len={1900} count={6} color="#8fb8de" opacity={0.28} width={210} />
              <Fog color="#7f9db3" opacity={0.14} y={900} h={900} speed={10} layers={3} />
            </Layer>
            <Layer d={1}>
              <FaceCU t={t} t0={t < 10 ? 2 : 10} />
              <Blinds x={-220} y={140} w={1500} h={1250} rot={-9} skew={-16} color="#9fc2e6" opacity={0.3} pitch={76} thick={30} />
              {jess > 0.01 && (
                <div style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: 0.34 * jess, filter: 'blur(5px)'}}>
                  <Portrait who="jessica" x={-420} y={230} w={980} gx={0.4} smile={0.55} eye={0.8} ld={-0.6} light={0.9} lightColor="#ffd9a0" contrast={0.5} rim="#ffd9a0" rimSide={1} />
                </div>
              )}
            </Layer>
            <Layer d={1.55}>
              {/* foto lama di tangan Aziz */}
              <div style={{opacity: 1 - ramp(t, 14.5, 16.5) * 0.0}}>
                <Hand x={560} y={1120} w={520} mirror rot={-12} />
                <PhotoFrame x={560} y={1230} w={340} h={250} rot={-6} kind="couple" frame="polaroid" crease />
                <Hand x={90} y={1140} w={440} rot={10} />
              </div>
            </Layer>
            <Layer d={1.2}>
              <Dust n={45} size={2.8} speed={10} opacity={0.65} color="#cfe4f7" seed={4} />
            </Layer>
          </CameraRig>
        )}

        {/* 4–10s: tiga potongan cepat */}
        <Shot a={4} b={6}>
          <ShotYoung />
        </Shot>
        <Shot a={6} b={8}>
          <ShotCafe />
        </Shot>
        <Shot a={8} b={10}>
          <ShotMidnight />
        </Shot>
      </Stage>
      <KeyText lines={['CINTA ATAU', 'KEYAKINAN?']} t0={20.6} t1={25.5} y={250} size={118} track={14} glow="rgba(244,200,119,.55)" />
      <Subs cues={[...OPEN_CUE, ...C1]} />
      <FlashAt at={[2, 4, 6, 8, 10]} peak={0.75} />
      {t >= 2 && t < 2.5 && <div style={{position: 'absolute', inset: 0, background: '#e8f1ff', opacity: Math.pow(1 - ramp(t, 2, 2.5), 3) * 0.85}} />}
    </>
  );
};

/** Aziz muda dalam kegiatan keagamaan bersama keluarga. Bisa dipakai ulang. */
export const ShotYoung: React.FC<{zoomTo?: number}> = ({zoomTo = 1.12}) => {
  const t = useT();
  const cam = {x: mapT(t, 0, 2, -14, 14), y: 0, z: mapT(t, 0, 2.5, 1.0, zoomTo), focus: 1, ap: 8};
  return (
    <CameraRig cam={cam} hand={0.5}>
      <Layer d={0.3}>
        <Backdrop stops={[[0, '#1a0f08'], [60, '#43260f'], [100, '#120a05']]} />
        <Glow x={840} y={520} r={620} color="rgba(255,172,80,.55)" />
        <div style={{position: 'absolute', left: 560, top: 260, width: 400, height: 560, background: 'linear-gradient(180deg,#2a1a0e,#6b4524)', opacity: 0.8}} />
      </Layer>
      <Layer d={0.7}>
        <Bust kind="peci" x={-70} y={620} w={460} tone="#b58059" cloth="#e5dcc8" light="#ffc27a" dim={0.45} ld={0.8} />
        <Bust kind="hijab" x={650} y={580} w={470} tone="#b98660" light="#ffc27a" dim={0.45} ld={-0.3} />
        <Bust kind="kid" x={470} y={860} w={260} tone="#bb8a63" cloth="#e5dcc8" light="#ffc27a" dim={0.4} />
      </Layer>
      <Layer d={1}>
        <Portrait who="aziz" young x={180} y={760} w={720} gx={-0.4} gy={0.4} eye={0.85} brow={-0.15} smile={0.12} ld={0.85} light={0.85} lightColor="#ffc27a" rim="#ffb25a" rimSide={1} contrast={0.7} dim={0.1} />
      </Layer>
      <Layer d={1.4}>
        {/* buku di atas rehal, bercahaya hangat */}
        <div style={{position: 'absolute', left: 150, top: 1560, width: 780, height: 300, transform: 'perspective(900px) rotateX(48deg)', background: 'linear-gradient(90deg,#f1e2c0,#e2cfa3 48%,#cdb987 50%,#e2cfa3 52%,#f1e2c0)', boxShadow: '0 0 120px rgba(255,190,100,.6)'}} />
        <Glow x={540} y={1600} r={520} color="rgba(255,190,100,.45)" />
      </Layer>
      <Layer d={1.2}>
        <Dust n={40} size={3} speed={12} opacity={0.7} color="#ffd9a0" seed={8} />
      </Layer>
    </CameraRig>
  );
};

/** Aziz & Jessica tertawa di kafe. */
export const ShotCafe: React.FC<{zoomTo?: number; hand?: number}> = ({zoomTo = 1.1, hand = 0.6}) => {
  const t = useT();
  const cam = {x: mapT(t, 0, 2.5, -20, 20), y: 0, z: mapT(t, 0, 2.5, 1.0, zoomTo), focus: 1, ap: 10};
  const lg = 0.5 + 0.5 * Math.abs(Math.sin(t * 3.2));
  return (
    <CameraRig cam={cam} hand={hand}>
      <Layer d={0.3}>
        <CafeBack seed={3} />
      </Layer>
      <Layer d={1}>
        <Portrait who="aziz" x={-70} y={700} w={660} gx={0.7} gy={0.1} smile={0.9} open={0.25 + lg * 0.3} eye={0.62} brow={-0.1} turn={-0.4} ld={0.6} light={0.95} lightColor="#ffcf8a" rim="#ffb25a" rimSide={-1} contrast={0.5} />
        <Portrait who="jessica" x={470} y={720} w={640} gx={-0.7} gy={0.1} smile={1} open={0.3 + lg * 0.25} eye={0.6} brow={-0.15} turn={0.4} ld={-0.5} light={0.95} lightColor="#ffcf8a" rim="#ffc27a" rimSide={1} contrast={0.5} seed={2} />
      </Layer>
      <Layer d={1.3}>
        <Bokeh n={8} colors={['#ffd9a0', '#ffb35e']} area={[-50, 1300, 1100, 1900]} minR={40} maxR={110} seed={6} opacity={0.4} />
      </Layer>
    </CameraRig>
  );
};

/** Aziz sendirian tengah malam, cahaya dari ponsel. */
export const ShotMidnight: React.FC<{zoomTo?: number}> = ({zoomTo = 1.1}) => {
  const t = useT();
  const cam = {x: mapT(t, 0, 2.5, 8, -10), y: mapT(t, 0, 2.5, 0, -12), z: mapT(t, 0, 2.5, 1.0, zoomTo), focus: 1, ap: 12};
  return (
    <CameraRig cam={cam} hand={0.35}>
      <Layer d={0.25}>
        <Backdrop stops={[[0, '#04070b'], [60, '#0c1520'], [100, '#030508']]} />
        <NightCityWindow x={60} y={240} w={520} h={760} />
      </Layer>
      <Layer d={1}>
        <Portrait who="aziz" x={160} y={720} w={800} gx={0.1} gy={0.85} eye={0.65} brow={0.45} smile={-0.2} ld={0} light={0.55} contrast={0.85} lightColor="#9cc8ff" rim="#5f8fc0" rimSide={-1} rimAmt={0.4} dim={0.3} />
      </Layer>
      <Layer d={1.3}>
        <div style={{position: 'absolute', left: 280, top: 1520, width: 520, height: 520, background: 'radial-gradient(closest-side, rgba(170,210,255,.9), rgba(120,170,230,.25) 60%, transparent)', mixBlendMode: 'screen', opacity: 0.55 + Math.sin(t * 7) * 0.03}} />
        <div style={{position: 'absolute', left: 380, top: 1590, width: 320, height: 420, borderRadius: 30, background: 'linear-gradient(180deg,#d9ecff,#9cc4f0)', opacity: 0.92, boxShadow: '0 0 90px rgba(140,190,255,.8)'}} />
      </Layer>
      <Layer d={1.1}>
        <Dust n={30} size={2.4} speed={8} opacity={0.5} color="#b9d6f2" seed={11} />
      </Layer>
    </CameraRig>
  );
};

/* ════════════════════ SCENE 02 — SIAPA SEBENARNYA AZIZ? ════════════════════ */
const C2 = narrCues('s02');

const HouseFront: React.FC = () => {
  const t = useT();
  return (
    <>
      <Layer d={0.15}>
        <Backdrop stops={[[0, '#b9c9d6'], [38, '#f4d3a6'], [62, '#f8dcb3'], [100, '#9fb08a']]} />
        <Sun x={780} y={430} r={70} halo="#ffc27a" />
        <Skyline base={900} minH={120} maxH={260} color="#9aa9a6" seed={5} minW={110} maxW={230} />
        <Fog color="#fff0d6" opacity={0.3} y={900} h={500} speed={8} layers={3} />
      </Layer>
      <Layer d={0.5}>
        <SVG>
          {/* rumah */}
          <rect x={90} y={720} width={900} height={620} fill="#ead9bd" />
          <path d="M40 730 L540 460 L1040 730 Z" fill="#a8532f" />
          {Array.from({length: 12}).map((_, i) => (
            <line key={i} x1={80 + i * 80} y1={722} x2={520 + (i - 6) * 40 + 20} y2={470} stroke="#7e3a20" strokeWidth={4} opacity={0.5} />
          ))}
          <rect x={90} y={1300} width={900} height={40} fill="#b8a283" />
          <rect x={130} y={820} width={220} height={320} fill="#2a4a45" />
          <rect x={146} y={836} width={188} height={288} fill="#f3d9a0" opacity={0.55} />
          <rect x={730} y={820} width={220} height={320} fill="#2a4a45" />
          <rect x={746} y={836} width={188} height={288} fill="#f3d9a0" opacity={0.55} />
          <rect x={430} y={900} width={220} height={440} fill="#5a3a22" />
          <rect x={448} y={920} width={184} height={400} fill="#6e4a2c" />
          <circle cx={620} cy={1120} r={8} fill="#d9b25a" />
          <rect x={90} y={1340} width={900} height={200} fill="#8f8b7c" />
        </SVG>
        <Glow x={540} y={1130} r={260} color="rgba(255,210,140,.5)" ry={420} />
      </Layer>
      <Layer d={1.15}>
        <div style={{position: 'absolute', left: -40, top: 1500, width: 1200, height: 520, background: 'linear-gradient(180deg,#5a6a3e,#2b3a22)'}} />
        <SVG>
          <path d="M320 1920 L460 1500 L620 1500 L860 1920 Z" fill="#b6a688" />
        </SVG>
        <Plant x={90} y={1560} s={1.1} color="#2b4a2a" pot="#8a4a2a" />
        <Plant x={1000} y={1560} s={1.1} color="#2b4a2a" pot="#8a4a2a" />
      </Layer>
      <Layer d={1.7}>
        <Fronds x={-40} y={1100} s={1.4} color="#0e1a10" n={6} spread={110} rot={22} seed={2} />
        <Fronds x={1120} y={1000} s={1.3} color="#0e1a10" n={6} spread={110} rot={-24} seed={5} />
      </Layer>
      <Layer d={0.9}>
        <Shafts x={780} y={430} angle={112} spread={50} len={1800} count={8} color="#ffe0a8" opacity={0.32} width={170} />
        <Dust n={50} size={3} speed={-14} opacity={0.7} color="#fff0cc" seed={2} />
      </Layer>
    </>
  );
};

const LivingRoom: React.FC<{px: number}> = ({px}) => {
  const t = useT();
  return (
    <>
      <Layer d={0.2}>
        <Backdrop stops={[[0, '#3a2414'], [100, '#1c110a']]} />
        <div style={{position: 'absolute', left: -100, top: 1320, width: 1500, height: 700, background: 'linear-gradient(180deg,#46301c,#1a0f08)'}} />
      </Layer>
      <Layer d={0.55}>
        {/* jendela tirai dengan cahaya pagi */}
        <div style={{position: 'absolute', left: 700, top: 300, width: 380, height: 760, background: 'linear-gradient(180deg,#fff2d6,#f6cf94)', boxShadow: '0 0 180px rgba(255,210,140,.8)'}} />
        <div style={{position: 'absolute', left: 690, top: 290, width: 400, height: 780, boxShadow: 'inset 0 0 0 14px #3b2616'}} />
        <div style={{position: 'absolute', left: 860, top: 300, width: 14, height: 760, background: '#3b2616'}} />
        <Shafts x={880} y={620} angle={120} spread={46} len={1700} count={7} color="#ffe3b0" opacity={0.3} width={150} />
        {/* rak buku */}
        <div style={{position: 'absolute', left: 60, top: 340, width: 520, height: 880, background: '#2a190d', boxShadow: 'inset 0 0 0 10px #3d2614'}} />
        {[0, 1, 2, 3].map((r) => (
          <div key={r} style={{position: 'absolute', left: 80, top: 360 + r * 215 + 130, width: 480, height: 10, background: '#4a3018'}} />
        ))}
        {[0, 1, 2, 3].map((r) =>
          Array.from({length: 13}).map((_, i) => (
            <div key={r + '_' + i} style={{position: 'absolute', left: 84 + i * 36, top: 360 + r * 215 + 12 + (i % 3) * 8, width: 28 + (i % 2) * 6, height: 118 - (i % 3) * 8, background: ['#7a3b2a', '#2f4a45', '#b08a4a', '#4a3a5a', '#8a5a34', '#243b52'][(i + r * 2) % 6], opacity: 0.85}} />
          )),
        )}
      </Layer>
      <Layer d={0.95}>
        {/* foto keluarga di dinding & buffet */}
        <PhotoFrame x={850} y={1200} w={190} h={140} rot={-2} kind="family" frame="wood" />
        <PhotoFrame x={190} y={1190} w={150} h={110} rot={3} kind="young" frame="wood" />
        <PhotoFrame x={380} y={1180} w={120} h={90} rot={-4} kind="family" frame="thin" />
        <div style={{position: 'absolute', left: -20, top: 1290, width: 1120, height: 260, background: 'linear-gradient(180deg,#3d2514,#26160b)', boxShadow: '0 30px 60px rgba(0,0,0,.5)'}} />
        <LampGlow x={620} y={1230} r={170} />
        <div style={{position: 'absolute', left: 600, top: 1150, width: 40, height: 140, background: '#e9d2a0', borderRadius: '50% 50% 8px 8px / 30% 30% 8px 8px', opacity: 0.9}} />
        <div style={{position: 'absolute', left: 150, top: 1290, width: 700, height: 12, background: '#5a3a22'}} />
      </Layer>
      <Layer d={1.5}>
        <Bokeh n={9} colors={['#ffd9a0', '#ffb35e']} area={[-50, 1400, 1100, 1900]} minR={50} maxR={120} seed={9} opacity={0.45} />
        <Dust n={40} size={3.2} speed={12} opacity={0.7} color="#ffe6b8" seed={7} />
      </Layer>
    </>
  );
};

const CityWalk: React.FC = () => {
  const t = useT();
  const ph = t * 6.2;
  return (
    <>
      <Layer d={0.15}>
        <Backdrop stops={[[0, '#7f95a8'], [45, '#c9c6b8'], [100, '#4b5560']]} />
        <Skyline base={1000} minH={300} maxH={780} color="#8b98a4" seed={12} minW={120} maxW={260} lit="#ffe9c0" litP={0.18} />
      </Layer>
      <Layer d={0.4}>
        <Skyline base={1180} minH={380} maxH={900} color="#5f6b78" seed={31} minW={140} maxW={300} lit="#ffe0a8" litP={0.22} />
        <Fog color="#c8d4dc" opacity={0.22} y={1000} h={600} speed={9} layers={3} seed={4} />
      </Layer>
      <Layer d={0.8}>
        <Bokeh n={14} colors={['#ffe0a8', '#ffb86e', '#cfe4f7']} area={[-50, 700, 1100, 1300]} minR={30} maxR={80} seed={13} opacity={0.5} />
        <div style={{position: 'absolute', left: -200, top: 1400, width: W + 400, height: 700, background: 'linear-gradient(180deg,#3c3f45,#1c1e22)'}} />
      </Layer>
      <Layer d={1}>
        <Walker who="aziz" x={540} y={1760} h={1000} ph={ph} view="side" color="#101820" rim="#d9e6f2" rimSide={-1} rimAmt={0.7} />
      </Layer>
      <Layer d={1.5}>
        {[0, 1, 2].map((i) => {
          const x = ((i * 520 - t * 160 + 1600) % 1900) - 400;
          return <Walker key={i} who="extra" x={x} y={1900 + i * 10} h={900 + i * 40} ph={t * 5 + i * 2} view="side" mirror={i % 2 === 1} color="#07090d" rim="#cfe0f0" rimAmt={0.3} blur={7} opacity={0.9} hair={i === 1 ? 'hijab' : 'short'} />;
        })}
      </Layer>
    </>
  );
};

export const Scene02: React.FC = () => {
  const t = useT();
  // 0–6.2 eksterior → masuk ruang keluarga; 6.2–11.4 interior; 11.4–15.2 Aziz muda; 15.2–16.4 match cut; 16.4–22 kota
  const ext = t < 6.4;
  const camExt = {x: 0, y: mapT(t, 0, 6.2, 30, -20), z: mapT(t, 0, 6.2, 1.0, 1.9), focus: 1, ap: 4};
  const door = ramp(t, 4.6, 6.4);
  const camRoom = {x: mapT(t, 6.2, 11.5, -140, 170), y: 0, z: 1.06, focus: kf(t, [[6.2, 1], [8, 1], [8.8, 1.5], [10, 1.5], [10.8, 1]]), ap: 10};
  const camMatch = t >= 15.2 ? 1 : 0;
  const grade = t < 11.4 ? GRADE.amber : t < 15.2 ? GRADE.amber : mixGrade(GRADE.amber, GRADE.desat, seg(t, 15.2, 16.8));
  const matchMix = ramp(t, 14.9, 15.8);
  return (
    <>
      <Stage grade={grade} ca={0.5} vig={0.42} heart={0}>
        <Shot a={0} b={6.9}>
          <CameraRig cam={camExt} hand={0.15}>
            <HouseFront />
          </CameraRig>
          {door > 0 && <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 54% 62%, rgba(255,214,150,.95), rgba(255,200,120,.0) 60%)', opacity: door * 0.9, mixBlendMode: 'screen'}} />}
        </Shot>
        <Shot a={6.2} b={11.6} fi={0.7}>
          <CameraRig cam={camRoom} hand={0.35}>
            <LivingRoom px={0} />
          </CameraRig>
        </Shot>
        <Shot a={11.4} b={16.0} fi={0.3}>
          <ShotYoungWide />
        </Shot>
        <Shot a={15.1} b={22.6} fi={1.1}>
          <ShotAdultWalk />
        </Shot>
        <LightLeak intensity={0.2 + 0.25 * (1 - ramp(t, 14, 16))} />
        {t > 11 && t < 12 && <FlashAt at={[11.4]} dur={0.3} peak={0.5} />}
      </Stage>
      <Quote text="Setiap orang memiliki perjalanan hidupnya sendiri." t0={17.6} t1={22.2} y={300} />
      <Subs cues={C2} />
    </>
  );
};

/** Aziz muda lebih lebar, kamera dolly-in sampai wajah menempati posisi yang sama dengan Aziz dewasa (match cut wajah). */
const ShotYoungWide: React.FC = () => {
  const t = useT();
  const z = mapT(t, 0, 4.6, 1.0, 1.28);
  const cam = {x: 0, y: 0, z, focus: 1, ap: 8};
  return (
    <CameraRig cam={cam} hand={0.45}>
      <Layer d={0.3}>
        <Backdrop stops={[[0, '#2a190b'], [60, '#4f2d12'], [100, '#140b06']]} />
        <Glow x={300} y={560} r={700} color="rgba(255,170,76,.5)" />
      </Layer>
      <Layer d={0.7}>
        <Bust kind="peci" x={-40} y={560} w={440} tone="#b58059" cloth="#e5dcc8" light="#ffc27a" dim={0.45} ld={0.7} />
        <Bust kind="hijab" x={700} y={620} w={420} tone="#b98660" light="#ffc27a" dim={0.45} ld={-0.4} />
      </Layer>
      <Layer d={1}>
        <Portrait who="aziz" young x={140} y={560} w={800} gx={0.2} gy={0.1} eye={0.9} brow={-0.1} smile={0.15} ld={0.8} light={0.9} lightColor="#ffc27a" rim="#ffb25a" rimSide={1} contrast={0.6} dim={0.05} />
      </Layer>
      <Layer d={1.3}>
        <Dust n={40} size={3} speed={12} opacity={0.7} color="#ffd9a0" seed={3} />
      </Layer>
    </CameraRig>
  );
};

const ShotAdultWalk: React.FC = () => {
  const t = useT();
  // 0–1.2s: wajah dewasa pada posisi/skala sama (match), lalu kamera mundur ke tracking jalan kaki
  const face = 1 - ramp(t, 0.5, 1.8);
  const cam = {x: mapT(t, 1.2, 7, -60, 60), y: 0, z: 1.0, focus: 1, ap: 6};
  return (
    <>
      {face > 0.01 && (
        <div style={{position: 'absolute', inset: 0, opacity: face}}>
          <Backdrop stops={[[0, '#7f95a8'], [100, '#3b4552']]} />
          <Portrait who="aziz" x={140} y={560} w={800} gx={-0.2} gy={0.1} eye={0.9} brow={0.2} smile={-0.1} ld={-0.7} light={0.85} lightColor="#cfe4f7" rim="#e6f0f8" rimSide={1} contrast={0.6} />
        </div>
      )}
      <CameraRig cam={cam} hand={0.5}>
        <CityWalk />
      </CameraRig>
    </>
  );
};

/* ════════════════════ SCENE 03 — PERTEMUAN DENGAN JESSICA ════════════════════ */
const C3 = narrCues('s03');

const EventBG: React.FC<{t: number}> = ({t}) => (
  <>
    <Layer d={0.15}>
      <Backdrop stops={[[0, '#9fb2c0'], [40, '#f2d3a0'], [100, '#7a8a6a']]} />
      <Skyline base={940} minH={200} maxH={520} color="#8d9aa0" seed={8} minW={120} maxW={250} />
      <Sun x={150} y={380} r={60} halo="#ffc27a" />
    </Layer>
    <Layer d={0.45}>
      <TreeLayer trees={[{x: 60, y: 1180, s: 1.5, seed: 1}, {x: 980, y: 1160, s: 1.7, seed: 2}]} color="#20301c" leaf="#33472a" rim="#f6d58f" />
      <Skyline base={1120} minH={90} maxH={170} color="#6e7d78" seed={15} minW={160} maxW={300} />
    </Layer>
    <Layer d={0.8}>
      {/* tenda kegiatan sosial */}
      <SVG>
        <path d="M-60 760 L540 560 L1140 760 Z" fill="#f2e7d0" />
        <path d="M-60 760 L540 560 L300 760 Z" fill="#e4d4b0" opacity={0.6} />
        {Array.from({length: 7}).map((_, i) => (
          <path key={i} d={`M${-60 + i * 170} 760 q85 40 170 0 l0 -10 l-170 0 z`} fill={i % 2 ? '#d86a3e' : '#f6efde'} />
        ))}
        <rect x={-10} y={760} width={14} height={640} fill="#5b4a3a" />
        <rect x={1076} y={760} width={14} height={640} fill="#5b4a3a" />
        <rect x={-40} y={1180} width={1200} height={40} fill="#7a5a3a" />
        <rect x={-40} y={1220} width={1200} height={14} fill="#352417" />
      </SVG>
      <StringLights x0={-20} x1={1100} y={800} sag={60} n={14} />
      <div style={{position: 'absolute', left: -200, top: 1360, width: W + 400, height: 700, background: 'linear-gradient(180deg,#7b7a66,#3a3a30)'}} />
    </Layer>
  </>
);

const Crate: React.FC<{x: number; y: number; w: number; h: number; c?: string}> = ({x, y, w, h, c = '#a97c4a'}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: `linear-gradient(180deg,${c},#6f4a28)`, boxShadow: 'inset 0 0 0 6px rgba(60,35,15,.6), 0 14px 30px rgba(0,0,0,.4)'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: '48%', height: 8, background: 'rgba(40,24,10,.45)'}} />
  </div>
);

export const Scene03: React.FC = () => {
  const t = useT();
  const grade = t > 18.2 ? mixGrade(GRADE.golden, GRADE.desat, seg(t, 18.2, 20.6)) : GRADE.golden;
  const zWide = mapT(t, 0, 5, 1.0, 1.12);
  // Jessica masuk dari kanan, Aziz menyusun peti
  const jx = kf(t, [[0.6, 1250], [3.6, 760]]);
  const ph = t * 5.4;
  return (
    <>
      <Stage grade={grade} ca={0.3} vig={0.4}>
        {/* 0–5: wide */}
        <Shot a={0} b={5.2}>
          <CameraRig cam={{x: mapT(t, 0, 5, -30, 20), y: 0, z: zWide, focus: 1, ap: 6}} hand={0.2}>
            <EventBG t={t} />
            <Layer d={1}>
              <Crate x={140} y={1380} w={240} h={170} />
              <Crate x={380} y={1420} w={200} h={140} c="#b78a52" />
              <Crate x={180} y={1250} w={200} h={130} c="#b98c54" />
              <Walker who="aziz" x={420} y={1560} h={820} ph={t * 3.2} view="side" color="#12202a" rim="#ffd290" rimSide={1} />
              <Walker who="jessica" x={jx} y={1600} h={800} ph={t * 5.0} view="side" mirror color="#2a2420" rim="#ffd290" rimSide={-1} />
            </Layer>
            <Layer d={1.4}>
              <Dust n={40} size={3} speed={10} opacity={0.7} color="#ffe6b0" seed={5} />
            </Layer>
          </CameraRig>
        </Shot>
        {/* 5–9: Jessica tertawa kecil */}
        <Shot a={5.2} b={9.0} fi={0.3}>
          <ClosePortrait who="jessica" />
        </Shot>
        {/* 9–12.2: Aziz mendengarkan serius */}
        <Shot a={9.0} b={12.2} fi={0.3}>
          <ClosePortrait who="aziz" />
        </Shot>
        {/* 12.2–16.4: berjalan sambil berbincang (tracking) */}
        <Shot a={12.2} b={16.4} fi={0.3}>
          <WalkTalk />
        </Shot>
        {/* 16.4–21: bekerja bersama + rack focus ke jarak di antara mereka */}
        <Shot a={16.4} b={21.8} fi={0.4}>
          <WorkTogether />
        </Shot>
        <LightLeak intensity={0.18} colors={['#ffb25a', '#ff8a5a', '#ffe0a0']} />
      </Stage>
      <Subs cues={C3} />
    </>
  );
};

const ClosePortrait: React.FC<{who: 'aziz' | 'jessica'}> = ({who}) => {
  const t = useT();
  const isJ = who === 'jessica';
  const cam = {x: mapT(t, 0, 3.8, isJ ? 20 : -20, isJ ? -20 : 20), y: 0, z: mapT(t, 0, 3.8, 1.0, 1.1), focus: 1, ap: 10};
  const laugh = isJ ? 0.55 + 0.45 * Math.abs(Math.sin(t * 5.2)) * (t > 0.5 && t < 2.8 ? 1 : 0.2) : 0;
  return (
    <CameraRig cam={cam} hand={0.35}>
      <Layer d={0.3}>
        <Backdrop stops={[[0, '#b7b89a'], [50, '#e6c28a'], [100, '#6c5a38']]} />
        <Bokeh n={22} colors={['#fff0c4', '#ffd27f', '#ffb86e']} minR={36} maxR={120} seed={isJ ? 3 : 8} opacity={0.65} />
      </Layer>
      <Layer d={1}>
        <Portrait
          who={who}
          x={isJ ? -130 : -80}
          y={250}
          w={1300}
          gx={isJ ? -0.4 : 0.5}
          gy={0.05}
          smile={isJ ? 0.85 : 0.08}
          open={isJ ? laugh * 0.55 : 0}
          eye={isJ ? 0.55 : 0.95}
          brow={isJ ? -0.1 : 0.25}
          turn={isJ ? 0.25 : -0.3}
          ld={isJ ? -0.7 : 0.7}
          light={0.95}
          lightColor="#ffd9a0"
          rim="#ffe0aa"
          rimSide={isJ ? 1 : -1}
          rimAmt={0.9}
          contrast={0.55}
          tilt={isJ ? 2 : -1}
        />
      </Layer>
      <Layer d={1.5}>
        <Dust n={36} size={3} speed={10} opacity={0.7} color="#fff0c4" seed={isJ ? 6 : 9} />
      </Layer>
    </CameraRig>
  );
};

const WalkTalk: React.FC = () => {
  const t = useT();
  const cam = {x: t * 36, y: 0, z: 1.0, focus: 1, ap: 5};
  return (
    <CameraRig cam={cam} hand={0.35}>
      <Layer d={0.12}>
        <Backdrop stops={[[0, '#a7b6c1'], [45, '#f4d6a6'], [100, '#6b7a5c']]} />
        <Sun x={900} y={420} r={64} halo="#ffc27a" />
      </Layer>
      <Layer d={0.35}>
        <Skyline base={1080} minH={260} maxH={700} color="#8c9aa3" seed={19} minW={130} maxW={260} lit="#ffe9c0" litP={0.12} />
      </Layer>
      <Layer d={0.6}>
        <TreeLayer trees={Array.from({length: 8}).map((_, i) => ({x: i * 380 - 200, y: 1250, s: 1.2 + (i % 3) * 0.2, seed: i}))} color="#1d2a18" leaf="#2f4326" rim="#ffe1a0" />
      </Layer>
      <Layer d={0.9}>
        <div style={{position: 'absolute', left: -600, top: 1330, width: W + 1400, height: 700, background: 'linear-gradient(180deg,#8d8a72,#3a392f)'}} />
        <Bokeh n={10} colors={['#ffe0a8', '#ffd27f']} area={[-200, 1000, 1300, 1400]} minR={26} maxR={60} seed={7} opacity={0.4} />
      </Layer>
      <Layer d={1}>
        <Walker who="aziz" x={400} y={1780} h={900} ph={t * 5.4} view="side" color="#12202a" rim="#ffd290" rimSide={1} />
        <Walker who="jessica" x={700} y={1790} h={860} ph={t * 5.4 + 1.2} view="side" color="#2a2420" rim="#ffd290" rimSide={1} />
      </Layer>
      <Layer d={1.4}>
        <Dust n={30} size={3} speed={8} opacity={0.6} color="#fff0c4" seed={14} />
      </Layer>
    </CameraRig>
  );
};

const WorkTogether: React.FC = () => {
  const t = useT();
  const focus = kf(t, [[0, 1], [3.2, 1], [4.4, 0.5], [5.4, 0.5]]);
  const cam = {x: 0, y: 0, z: mapT(t, 0, 5.4, 1.0, 1.1), focus, ap: 22};
  const lift = Math.sin(t * 1.6) * 6;
  return (
    <CameraRig cam={cam} hand={0.25}>
      <Layer d={0.2}>
        <EventBGLite />
      </Layer>
      <Layer d={0.5}>
        <Crate x={640} y={1300} w={320} h={220} />
      </Layer>
      <Layer d={1}>
        <Portrait who="aziz" x={-80} y={560} w={680} gx={0.8} gy={0.3} smile={0.12} eye={0.95} brow={0.1} turn={-0.35} ld={0.6} light={0.92} lightColor="#ffd290" rim="#ffe0aa" rimSide={-1} contrast={0.55} />
        <Portrait who="jessica" x={480} y={580} w={640} gx={-0.8} gy={0.3} smile={0.3} eye={0.85} brow={-0.1} turn={0.35} ld={-0.5} light={0.92} lightColor="#ffd290" rim="#ffe0aa" rimSide={1} contrast={0.55} seed={2} />
      </Layer>
      <Layer d={1.5}>
        <Crate x={270} y={1460 + lift} w={540} h={340} c="#b5894f" />
        <Hand x={170} y={1450 + lift} w={300} rot={8} />
        <Hand x={780} y={1450 + lift} w={300} mirror rot={-8} />
      </Layer>
      <Layer d={1.2}>
        <Dust n={34} size={3} speed={10} opacity={0.7} color="#fff0c4" seed={12} />
      </Layer>
    </CameraRig>
  );
};

export const EventBGLite: React.FC = () => (
  <>
    <Backdrop stops={[[0, '#b4a98a'], [50, '#e6c28a'], [100, '#5d4d34']]} />
    <StringLights x0={-20} x1={1100} y={260} sag={70} n={14} seed={3} />
    <Bokeh n={20} colors={['#fff0c4', '#ffd27f', '#ffb86e']} minR={36} maxR={110} seed={2} opacity={0.55} />
  </>
);
