import React from 'react';
import {CameraRig, GRADE, H, Layer, Shot, Stage, W, clamp, easeIO, hash, kf, lerp, mapT, mixGrade, ramp, seg, useT, rgba, loop} from '../lib/core';
import {Backdrop, Bench, Glow, LampGlow, SVG, Sun, Tree, TreeLayer} from '../lib/art';
import {Bokeh, Dust, Flare, Fog, LightLeak, Shafts} from '../lib/fx';
import {Portrait, Walker, Bust} from '../lib/people';
import {KeyText, Quote, Subs} from '../lib/text';
import {FlashAt, narrCues} from './common';
import {CLOSING, REFS} from '../story';

/* ════════════════════ SCENE 10 — PERJALANAN MEMAHAMI DIRI ════════════════════ */
const C10 = narrCues('s10');

/** Jalan senja dari belakang: perspektif dengan tiang lampu & pohon yang mendekat. */
const StreetBack: React.FC<{t: number}> = ({t}) => {
  const items = Array.from({length: 7}).map((_, i) => {
    const p = (((t * 0.1 + i / 7) % 1) + 1) % 1;
    return {p, s: Math.pow(p, 2.1), i};
  });
  return (
    <>
      <Layer d={0.1}>
        <Backdrop stops={[[0, '#6b7f96'], [30, '#e3b98a'], [47, '#f4c486'], [100, '#2d323b']]} />
        <Sun x={540} y={880} r={60} halo="#ffb25a" />
      </Layer>
      <Layer d={0.25}>
        <SVG>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const w = 110 + hash(i * 3) * 120;
            const h = 160 + hash(i * 5) * 380;
            return <rect key={'l' + i} x={-30 + i * 70 - (i > 3 ? 0 : 0)} y={900 - h} width={w} height={h + 100} fill="#4a4f5c" opacity={0.85} />;
          })}
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const w = 110 + hash(i * 7) * 120;
            const h = 160 + hash(i * 11) * 380;
            return <rect key={'r' + i} x={1110 - i * 70 - w} y={900 - h} width={w} height={h + 100} fill="#4a4f5c" opacity={0.85} />;
          })}
        </SVG>
        <Fog color="#f6d3a0" opacity={0.3} y={900} h={420} speed={5} />
      </Layer>
      <Layer d={0.5}>
        {/* trotoar + jalan dalam perspektif */}
        <SVG>
          <polygon points="-300,1980 540,900 1380,1980" fill="#34363c" />
          <polygon points="-300,1980 540,900 300,1980" fill="#4a4a48" opacity={0.0} />
          <polygon points="-1400,1980 540,900 -300,1980" fill="#5a574d" />
          <polygon points="1380,1980 540,900 2500,1980" fill="#5a574d" />
          <polygon points="-300,1980 540,900 -260,1980" fill="#8a8470" opacity={0.7} />
          <polygon points="1380,1980 540,900 1340,1980" fill="#8a8470" opacity={0.7} />
        </SVG>
        <Glow x={540} y={930} r={600} color="rgba(255,190,110,.55)" ry={260} />
        {items.map(({s, i, p}) => {
          const side = i % 2 === 0 ? -1 : 1;
          const x = 540 + side * lerp(40, 820, s);
          const base = lerp(910, 1940, s);
          const hh = lerp(40, 980, s);
          return (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: x - lerp(1, 9, s), top: base - hh, width: lerp(2, 18, s), height: hh, background: '#15171c', opacity: Math.min(1, p * 5)}} />
              <Glow x={x - side * lerp(2, 80, s)} y={base - hh} r={lerp(20, 260, s)} color="rgba(255,206,130,.85)" opacity={Math.min(1, p * 5)} />
            </React.Fragment>
          );
        })}
      </Layer>
      <Layer d={0.9}>
        <Dust n={40} size={3} speed={-9} opacity={0.6} color="#ffe2b0" seed={3} />
      </Layer>
    </>
  );
};

const AzizWalkShot: React.FC = () => {
  const t = useT();
  const ph = t * 5.4;
  const cam = {x: Math.sin(t * 0.5) * 12, y: 0, z: mapT(t, 0, 18, 1.0, 1.1), focus: 1, ap: 5};
  return (
    <CameraRig cam={cam} hand={0.4}>
      <StreetBack t={t} />
      <Layer d={1}>
        <Walker who="aziz" x={540} y={1780} h={1000} ph={ph} view="back" color="#0c1218" rim="#ffc27a" rimSide={0} rimAmt={0.85} />
      </Layer>
      <Layer d={1.4}>
        <Flare x={540} y={900} color="#ffc27a" size={120} streak={9} intensity={0.55} ghosts={false} />
      </Layer>
    </CameraRig>
  );
};

/** Jessica duduk di dekat jendela, berpikir. */
export const JessicaWindow: React.FC<{warm?: number; zoom?: number}> = ({warm = 1, zoom = 0}) => {
  const t = useT();
  const cam = {x: mapT(t, 0, 6, -14, 14), y: 0, z: 1.0 + zoom * mapT(t, 0, 6, 0, 0.1), focus: 1, ap: 8};
  return (
    <CameraRig cam={cam} hand={0.25}>
      <Layer d={0.25}>
        <Backdrop stops={[[0, '#3a2a22'], [55, '#6a4b38'], [100, '#1e1511']]} />
        <div style={{position: 'absolute', left: -60, top: 220, width: 560, height: 1000, background: 'linear-gradient(180deg,#f2b072,#f7d09a 60%,#fbe6bd)', boxShadow: '0 0 260px rgba(255,190,110,.85)'}} />
        <div style={{position: 'absolute', left: 200, top: 220, width: 12, height: 1000, background: '#2a1a10'}} />
        <div style={{position: 'absolute', left: -60, top: 640, width: 560, height: 12, background: '#2a1a10'}} />
        <Bokeh n={10} colors={['#ffe0a8', '#ffb86e']} area={[-30, 300, 480, 1100]} minR={22} maxR={60} seed={14} opacity={0.5} />
        <Shafts x={200} y={520} angle={20} spread={34} len={1700} count={7} color="#ffd9a0" opacity={0.3} width={170} />
      </Layer>
      <Layer d={1}>
        <Portrait who="jessica" x={190} y={560} w={900} gx={-0.9} gy={-0.05} eye={0.8} brow={-0.3} smile={-0.02} turn={-0.45} ld={-0.9} light={0.95 * warm} lightColor="#ffcf94" rim="#ffd9a0" rimSide={-1} rimAmt={0.9} contrast={0.7} tilt={-1.5} seed={2} />
      </Layer>
      <Layer d={1.3}><Dust n={40} size={3.2} speed={9} opacity={0.7} color="#ffe2b0" seed={8} /></Layer>
    </CameraRig>
  );
};

export const Scene10: React.FC = () => {
  const t = useT();
  const seam = kf(t, [[0, 1.15], [11.4, 1.15], [13.4, 0.5]], easeIO); // posisi seam (0..1 lebar)
  const split = t >= 7.0;
  const grade = mixGrade(GRADE.desat, GRADE.hour, seg(t, 0, 18) * 0.5);
  return (
    <>
      <Stage grade={grade} ca={0.5} vig={0.45}>
        {/* Aziz berjalan (kamera mengikuti dari belakang) */}
        <Shot a={0} b={18.6}>
          <AzizWalkShot />
        </Shot>
        {/* 7–11.4 Jessica menutupi layar penuh, 11.4+ split-screen dua kehidupan */}
        <Shot a={7.0} b={18.6}>
          <SplitJessica seam={seam} full={ramp(t, 7.0, 8.0)} />
        </Shot>
      </Stage>
      <Subs cues={C10} />
    </>
  );
};

const SplitJessica: React.FC<{seam: number; full: number}> = ({seam, full}) => {
  const t = useT();
  const lt = t; // waktu lokal sudah relatif terhadap Shot
  // 0–4.4s lokal (=7–11.4 global): Jessica memenuhi layar; lalu tergeser jadi separuh kanan
  const gt = lt + 7.0;
  const s = gt < 11.4 ? 0 : seg(gt, 11.4, 13.4);
  const left = lerp(0, 50, s); // lebar area kiri (persen) yang masih memperlihatkan Aziz
  return (
    <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${left}%)`, opacity: ramp(gt, 7.0, 8.0)}}>
      <JessicaWindow />
      <div style={{position: 'absolute', left: 0, top: 0, width: 6, height: H, background: 'linear-gradient(180deg,transparent,rgba(255,226,170,.9) 20%,rgba(255,226,170,.9) 80%,transparent)', filter: 'blur(3px)', opacity: s * 0.9, mixBlendMode: 'screen'}} />
    </div>
  );
};

/* ════════════════════ SCENE 11 — REFLEKSI FILOSOFIS ════════════════════ */
const C11 = narrCues('s11');

const ParkWide: React.FC<{t: number}> = ({t}) => {
  const sunX = 780;
  const sunY = 1000;
  return (
    <>
      <Layer d={0.12}>
        <Backdrop stops={[[0, '#5d6f8f'], [28, '#d99a74'], [46, '#f6bf7a'], [60, '#f9d79a'], [100, '#7a6a3c']]} />
        <Sun x={sunX} y={sunY} r={78} halo="#ff9d4a" />
        <Fog color="#ffd9a0" opacity={0.32} y={1050} h={520} speed={5} layers={3} />
      </Layer>
      <Layer d={0.3}>
        <TreeLayer trees={[{x: 60, y: 1180, s: 2.2, seed: 1}, {x: 330, y: 1160, s: 1.3, seed: 3}, {x: 960, y: 1170, s: 2.4, seed: 2}, {x: 1180, y: 1180, s: 1.6, seed: 5}]} color="#121a10" leaf="#1c2814" rim="#ffc27a" />
        {/* orang-orang kecil di kejauhan */}
        {[[200, 1210], [430, 1225], [880, 1215]].map(([x, y], i) => (
          <div key={i} style={{position: 'absolute', left: x, top: y - 58, width: 16, height: 58, background: '#150f0a', borderRadius: 8, opacity: 0.7}}>
            <div style={{position: 'absolute', left: 1, top: -13, width: 14, height: 14, borderRadius: '50%', background: '#150f0a'}} />
          </div>
        ))}
      </Layer>
      <Layer d={0.6}>
        <div style={{position: 'absolute', left: -500, top: 1200, width: W + 1000, height: 900, background: 'linear-gradient(180deg,#8a7a3e,#4f5a2a 40%,#222a16)'}} />
        <SVG>
          <path d="M-200 1990 L430 1230 L650 1230 L1380 1990 Z" fill="#c9b184" opacity={0.65} />
        </SVG>
        {/* bayangan panjang pohon di rumput, menjauhi matahari */}
        <div style={{position: 'absolute', left: 80, top: 1260, width: 760, height: 40, background: 'linear-gradient(90deg,rgba(0,0,0,.4),transparent)', transform: 'skewX(-72deg)', transformOrigin: '0 0', filter: 'blur(10px)'}} />
        <div style={{position: 'absolute', left: 960, top: 1280, width: 800, height: 46, background: 'linear-gradient(270deg,rgba(0,0,0,.4),transparent)', transform: 'skewX(72deg)', transformOrigin: '100% 0', filter: 'blur(10px)'}} />
      </Layer>
      <Layer d={0.8}>
        {/* tiang lampu taman */}
        {[120, 980].map((x, i) => (
          <React.Fragment key={x}>
            <div style={{position: 'absolute', left: x, top: 1000, width: 10, height: 380, background: '#14110e'}} />
            <Glow x={x + 5} y={1000} r={90} color="rgba(255,200,120,.55)" />
          </React.Fragment>
        ))}
      </Layer>
      <Layer d={1}>
        {/* satu lapisan: sandaran (belakang) → Aziz → dudukan (depan) agar proporsi & paralaks tetap menyatu */}
        <div style={{position: 'absolute', left: 520, top: 1480, width: 1000, height: 40, background: 'linear-gradient(90deg,rgba(0,0,0,.5),transparent)', transform: 'skewX(-66deg)', transformOrigin: '0 0', filter: 'blur(8px)'}} />
        <SVG>
          <Bench x={540} y={1474} s={2} color="#0d0b09" rim="#ffc27a" />
        </SVG>
        <Portrait who="aziz" x={540 - 125} y={1013} w={250} gx={0.5} gy={-0.05} eye={0.78} brow={0.2} smile={-0.05} turn={0.35} ld={0.9} light={0.5} lightColor="#ffb25a" rim="#ffc27a" rimSide={1} rimAmt={1} contrast={0.9} dim={0.08} tilt={1} />
        <SVG>
          <g transform="translate(540 1474) scale(2)">
            <rect x={-170} y={-64} width={340} height={18} rx={4} fill="#0d0b09" />
            <rect x={-170} y={-70} width={340} height={5} rx={2} fill="#ffc27a" opacity={0.35} />
            <rect x={-150} y={-46} width={12} height={52} fill="#0d0b09" />
            <rect x={138} y={-46} width={12} height={52} fill="#0d0b09" />
          </g>
        </SVG>
      </Layer>
      <Layer d={1.5}>
        <Dust n={60} size={3.6} speed={10} opacity={0.8} color="#ffe2b0" seed={3} blur={0.6} />
        <Flare x={sunX} y={sunY} color="#ffc27a" size={150} streak={10} intensity={0.8} />
      </Layer>
    </>
  );
};

export const Scene11: React.FC = () => {
  const t = useT();
  // dolly-out panjang dari MCU hingga wide, dipotong sebentar ke Jessica
  const z = kf(t, [[0, 5.2], [12.6, 1.0], [21, 1.04]], easeIO);
  const cx = 0;
  // menjaga Aziz tetap di tengah saat dolly-out dimulai, lalu perlahan turun ke sepertiga bawah (wide)
  const cy = 220 * (z - 1);
  const grade = mixGrade(GRADE.hour, GRADE.golden, 0.5 + 0.5 * Math.sin(t * 0.2));
  const toJ = t >= 13.0 && t < 15.6;
  return (
    <>
      <Stage grade={toJ ? GRADE.golden : grade} ca={0.9} vig={0.38}>
        {!toJ && (
          <CameraRig cam={{x: cx, y: cy, z, focus: 1, ap: z > 2.5 ? 6 : 2}} hand={0.2}>
            <ParkWide t={t} />
          </CameraRig>
        )}
        <Shot a={13.0} b={15.6} fi={0.35} fo={0.4}>
          <JessicaWindow zoom={1} />
        </Shot>
        <LightLeak intensity={0.22} colors={['#ffa24a', '#ff7a4a', '#ffe0a0']} />
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 72% 52%, rgba(255,200,130,.28), transparent 55%)', mixBlendMode: 'screen'}} />
      </Stage>
      <FlashAt at={[13.0, 15.6]} dur={0.2} peak={0.4} color="#ffe6b8" />
      <Quote text={CLOSING} t0={17.0} t1={21.0} y={300} size={58} width={900} />
      <Subs cues={C11} />
    </>
  );
};

/* ════════════════════ SCENE 12 — REFERENSI ILMIAH ════════════════════ */
export const Scene12: React.FC = () => {
  const t = useT();
  const tf = ramp(t, 0, 0.8);
  return (
    <>
      <Stage grade={GRADE.black} vig={0.55} bg="#000">
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 40%, #15110d, #000 70%)'}} />
        <div style={{position: 'absolute', left: 90, right: 90, top: 470, opacity: tf}}>
          <div style={{fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 54, letterSpacing: 10, color: '#f4c877', textShadow: '0 0 30px rgba(244,200,119,.4)'}}>PSYCHOLOGICAL</div>
          <div style={{fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 54, letterSpacing: 10, color: '#f4c877', textShadow: '0 0 30px rgba(244,200,119,.4)'}}>REFERENCES</div>
          <div style={{marginTop: 24, height: 2, width: 360 * ramp(t, 0.2, 1.4), background: 'linear-gradient(90deg,#f4c877,transparent)'}} />
        </div>
        {REFS.map((r, i) => {
          const a = ramp(t, 0.8 + i * 0.45, 1.3 + i * 0.45);
          return (
            <div key={i} style={{position: 'absolute', left: 90, right: 90, top: 760 + i * 170, opacity: a, transform: `translateY(${(1 - a) * 18}px)`, display: 'flex', gap: 28}}>
              <div style={{fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 40, color: '#f4c877', width: 44}}>{i + 1}</div>
              <div>
                <div style={{fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 34, color: '#f4f1ea', letterSpacing: 1}}>{r.a}</div>
                <div style={{fontFamily: '"Cormorant Garamond", Georgia, serif', fontStyle: 'italic', fontWeight: 500, fontSize: 40, color: '#e8dcc4', marginTop: 2}}>{r.t}</div>
                <div style={{fontFamily: 'Montserrat, sans-serif', fontWeight: 500, fontSize: 24, color: 'rgba(244,241,234,.5)', marginTop: 2}}>{r.d}</div>
              </div>
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 0, right: 0, top: 1560, textAlign: 'center', opacity: ramp(t, 4.4, 5.4), fontFamily: 'Montserrat, sans-serif', fontWeight: 500, fontSize: 26, letterSpacing: 2, color: 'rgba(244,241,234,.6)'}}>
          Kisah Aziz dan Jessica merupakan ilustrasi fiktif.
        </div>
        <Dust n={24} size={2} speed={5} opacity={0.35} color="#f4e4c0" seed={2} />
      </Stage>
    </>
  );
};
