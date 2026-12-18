import React from 'react';
import {H, W, rgba, useT, ramp} from '../lib/core';
import {Backdrop, Glow, LampGlow, Pendant} from '../lib/art';
import {Bokeh, GlassRain} from '../lib/fx';
import {chunkify, fit} from '../lib/text';
import {SCENES_META} from '../story';

export const narrCues = (id: string) => {
  const s = SCENES_META.find((x) => x.id === id)!;
  return fit(chunkify(s.narr), s.win[0], s.win[1]);
};

/** Kilatan putih singkat pada potongan cepat (flash frame). */
export const FlashAt: React.FC<{at: number[]; dur?: number; color?: string; peak?: number}> = ({at, dur = 0.22, color = '#fff3dc', peak = 0.7}) => {
  const t = useT();
  let o = 0;
  for (const a of at) if (t >= a && t < a + dur) o = Math.max(o, Math.pow(1 - ramp(t, a, a + dur), 2) * peak);
  if (o < 0.01) return null;
  return <div style={{position: 'absolute', inset: 0, background: color, opacity: o}} />;
};

/** Interior kafe hangat / dingin dengan jendela, bokeh jalan, lampu gantung. */
export const CafeBack: React.FC<{cool?: boolean; rain?: boolean; seed?: number; pendants?: boolean}> = ({cool = false, rain = false, seed = 1, pendants = true}) => {
  const bokehCols = cool ? ['#9cc4ea', '#c9e0f2', '#ffd9a0'] : ['#ffc27a', '#ff9e5e', '#ffe6b8'];
  return (
    <>
      <Backdrop stops={cool ? [[0, '#0e1822'], [55, '#1c2b39'], [100, '#0a1017']] : [[0, '#2a1a12'], [55, '#4d2e1a'], [100, '#170d08']]} />
      {/* jendela besar */}
      <div style={{position: 'absolute', left: 500, top: 230, width: 660, height: 1000, background: cool ? 'linear-gradient(180deg,#1f3550,#47677f 55%,#7e9bab)' : 'linear-gradient(180deg,#3a4f66,#8d8f8a 55%,#d0a876)', boxShadow: 'inset 0 0 90px rgba(0,0,0,.55)', overflow: 'hidden'}}>
        {rain && <GlassRain w={660} h={1000} seed={seed + 2} />}
      </div>
      <Bokeh n={16} colors={bokehCols} area={[540, 330, 1120, 1150]} minR={26} maxR={80} seed={seed} opacity={0.6} />
      <div style={{position: 'absolute', left: 500, top: 230, width: 14, height: 1000, background: '#0b0806'}} />
      <div style={{position: 'absolute', left: 820, top: 230, width: 10, height: 1000, background: '#0b0806'}} />
      <div style={{position: 'absolute', left: 1146, top: 230, width: 14, height: 1000, background: '#0b0806'}} />
      <div style={{position: 'absolute', left: 500, top: 230, width: 660, height: 12, background: '#0b0806'}} />
      <div style={{position: 'absolute', left: 500, top: 1218, width: 660, height: 14, background: '#0b0806'}} />
      {/* rak dinding kiri */}
      <div style={{position: 'absolute', left: -60, top: 520, width: 470, height: 14, background: '#2a1c12'}} />
      <div style={{position: 'absolute', left: -60, top: 760, width: 470, height: 14, background: '#2a1c12'}} />
      {[40, 120, 190, 270, 330].map((x, i) => (
        <div key={i} style={{position: 'absolute', left: x, top: 520 - 70 - (i % 3) * 14, width: 40 + (i % 2) * 14, height: 70 + (i % 3) * 14, background: '#150d08', borderRadius: 8}} />
      ))}
      {[70, 150, 230, 300].map((x, i) => (
        <div key={i} style={{position: 'absolute', left: x, top: 760 - 60 - (i % 2) * 18, width: 46, height: 60 + (i % 2) * 18, background: '#120a06', borderRadius: 6}} />
      ))}
      <Bokeh n={10} colors={['#ffbf70', '#ffd9a0']} area={[-20, 280, 420, 900]} minR={20} maxR={56} seed={seed + 9} opacity={0.5} />
      {pendants && (
        <>
          <Pendant x={190} y={430} len={620} color={cool ? '#cfe3ff' : '#ffb35e'} r={240} />
          <Pendant x={840} y={360} len={520} color={cool ? '#cfe3ff' : '#ffb35e'} r={210} />
        </>
      )}
      {/* lantai/meja gelap bawah */}
      <div style={{position: 'absolute', left: -200, top: 1500, width: W + 400, height: 700, background: 'linear-gradient(180deg,#120a06,#05030a)'}} />
    </>
  );
};

/** Kota malam dari balik jendela (untuk kamar). */
export const NightCityWindow: React.FC<{x: number; y: number; w: number; h: number; rain?: boolean}> = ({x, y, w, h, rain}) => (
  <>
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: 'linear-gradient(180deg,#0a121c,#1a2a3c 70%,#2a3a4a)', overflow: 'hidden'}}>
      {rain && <GlassRain w={w} h={h} seed={4} />}
    </div>
    <Bokeh n={14} colors={['#ffcf8a', '#9cc4ea', '#ff8a6a', '#fff0d0']} area={[x + 20, y + h * 0.35, x + w - 20, y + h - 20]} minR={16} maxR={46} seed={21} opacity={0.65} />
    <div style={{position: 'absolute', left: x - 12, top: y - 12, width: w + 24, height: 12, background: '#080a0e'}} />
    <div style={{position: 'absolute', left: x - 12, top: y + h, width: w + 24, height: 14, background: '#080a0e'}} />
    <div style={{position: 'absolute', left: x - 12, top: y - 12, width: 12, height: h + 26, background: '#080a0e'}} />
    <div style={{position: 'absolute', left: x + w, top: y - 12, width: 12, height: h + 26, background: '#080a0e'}} />
    <div style={{position: 'absolute', left: x + w / 2 - 5, top: y, width: 10, height: h, background: '#080a0e'}} />
  </>
);

export const _c = {H, rgba, Glow, LampGlow};
