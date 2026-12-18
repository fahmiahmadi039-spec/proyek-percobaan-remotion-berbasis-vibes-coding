import React, {useId} from 'react';
import {H, W, clamp, hash, lerp, loop, rgba, useQ, useT, vnoise} from './core';

const uid = (s: string) => 'x' + s.replace(/[^a-zA-Z0-9]/g, '');

/** Partikel debu / serbuk sari yang melayang. Deterministik. */
export const Dust: React.FC<{
  n?: number;
  color?: string;
  size?: number;
  speed?: number;
  opacity?: number;
  seed?: number;
  drift?: number;
  blur?: number;
}> = ({n = 50, color = '#ffe2b0', size = 3, speed = 16, opacity = 0.6, seed = 1, drift = 30, blur = 0}) => {
  const t = useT();
  const q = useQ();
  const cnt = q === 0 ? Math.round(n * 0.4) : n;
  const items = [];
  for (let i = 0; i < cnt; i++) {
    const r = hash(i * 7.3 + seed);
    const x0 = hash(i * 3.1 + seed) * W;
    const y0 = hash(i * 5.7 + seed * 2) * H;
    const y = (((y0 - speed * t * (0.35 + r)) % H) + H) % H;
    const x = x0 + Math.sin(t * (0.3 + r * 0.5) + i) * drift * (0.4 + r);
    const tw = 0.35 + 0.65 * Math.pow(Math.sin(t * (0.6 + r) + i * 2.1) * 0.5 + 0.5, 2);
    items.push(<circle key={i} cx={x} cy={y} r={size * (0.35 + r * 0.9)} fill={color} opacity={opacity * tw * (0.4 + r * 0.6)} />);
  }
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', mixBlendMode: 'screen', filter: blur ? `blur(${blur}px)` : undefined}}>
      {items}
    </svg>
  );
};

/** Bokeh: lingkaran cahaya lembut. */
export const Bokeh: React.FC<{
  n?: number;
  colors?: string[];
  minR?: number;
  maxR?: number;
  seed?: number;
  opacity?: number;
  drift?: number;
  area?: [number, number, number, number]; // x0,y0,x1,y1
  pulse?: number;
}> = ({n = 18, colors = ['#ffcf8a', '#ff9e5e', '#ffe9c4'], minR = 24, maxR = 90, seed = 3, opacity = 0.55, drift = 14, area = [0, 0, W, H], pulse = 0.25}) => {
  const t = useT();
  const q = useQ();
  const id = uid(useId());
  const cnt = q === 0 ? Math.round(n * 0.5) : n;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', mixBlendMode: 'screen'}}>
      <defs>
        {colors.map((c, i) => (
          <radialGradient id={`${id}g${i}`} key={i}>
            <stop offset="0" stopColor={c} stopOpacity="0.28" />
            <stop offset="0.72" stopColor={c} stopOpacity="0.5" />
            <stop offset="0.9" stopColor={c} stopOpacity="0.8" />
            <stop offset="1" stopColor={c} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      {Array.from({length: cnt}).map((_, i) => {
        const r = minR + hash(i * 2.3 + seed) * (maxR - minR);
        const x = lerp(area[0], area[2], hash(i * 4.1 + seed)) + Math.sin(t * 0.25 + i * 1.7) * drift;
        const y = lerp(area[1], area[3], hash(i * 6.7 + seed)) + Math.cos(t * 0.2 + i) * drift * 0.7;
        const p = 1 - pulse + pulse * (0.5 + 0.5 * Math.sin(t * (0.5 + hash(i) * 0.8) + i * 3));
        return <circle key={i} cx={x} cy={y} r={r} fill={`url(#${id}g${i % colors.length})`} opacity={opacity * p * (0.5 + 0.5 * hash(i * 9.1 + seed))} />;
      })}
    </svg>
  );
};

/** Kabut tipis bergerak. */
export const Fog: React.FC<{color?: string; opacity?: number; y?: number; h?: number; speed?: number; layers?: number; seed?: number}> = ({
  color = '#9fb4c6',
  opacity = 0.18,
  y = 1100,
  h = 700,
  speed = 14,
  layers = 3,
  seed = 1,
}) => {
  const t = useT();
  return (
    <>
      {Array.from({length: layers}).map((_, i) => {
        const x = -400 + ((hash(i * 3 + seed) * 1200 + t * speed * (0.6 + i * 0.4)) % 1600) - 400 + 400;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x - 600,
              top: y + (i - 1) * h * 0.25,
              width: 1800,
              height: h,
              background: `radial-gradient(closest-side, ${rgba(color, opacity)}, transparent)`,
              opacity: 0.6 + 0.4 * Math.sin(t * 0.3 + i * 2),
            }}
          />
        );
      })}
    </>
  );
};

/** Berkas cahaya (god rays) dari sebuah sumber yang tampak di layar. */
export const Shafts: React.FC<{
  x: number;
  y: number;
  angle: number; // derajat, 90 = ke bawah
  spread?: number;
  len?: number;
  count?: number;
  color?: string;
  opacity?: number;
  width?: number;
  seed?: number;
}> = ({x, y, angle, spread = 40, len = 1700, count = 7, color = '#ffd9a0', opacity = 0.35, width = 150, seed = 2}) => {
  const t = useT();
  const q = useQ();
  const id = uid(useId());
  const cnt = q === 0 ? Math.min(count, 4) : count;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', mixBlendMode: 'screen', filter: q > 0 ? 'blur(7px)' : undefined}}>
      <defs>
        {Array.from({length: cnt}).map((_, i) => {
          const a = ((angle + (i / Math.max(1, cnt - 1) - 0.5) * spread) * Math.PI) / 180;
          return (
            <linearGradient key={i} id={`${id}s${i}`} gradientUnits="userSpaceOnUse" x1={x} y1={y} x2={x + Math.cos(a) * len} y2={y + Math.sin(a) * len}>
              <stop offset="0" stopColor={color} stopOpacity="0.9" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </linearGradient>
          );
        })}
      </defs>
      {Array.from({length: cnt}).map((_, i) => {
        const a = ((angle + (i / Math.max(1, cnt - 1) - 0.5) * spread + loop(t + i * 3, 9) * 1.2) * Math.PI) / 180;
        const nx = -Math.sin(a);
        const ny = Math.cos(a);
        const w0 = 8 + hash(i + seed) * 14;
        const w1 = width * (0.5 + hash(i * 2 + seed));
        const ex = x + Math.cos(a) * len;
        const ey = y + Math.sin(a) * len;
        const flick = 0.55 + 0.45 * Math.sin(t * (0.5 + hash(i + seed) * 0.5) + i * 2.4);
        return (
          <polygon
            key={i}
            points={`${x + nx * w0},${y + ny * w0} ${x - nx * w0},${y - ny * w0} ${ex - nx * w1},${ey - ny * w1} ${ex + nx * w1},${ey + ny * w1}`}
            fill={`url(#${id}s${i})`}
            opacity={opacity * flick}
          />
        );
      })}
    </svg>
  );
};

/** Lens flare anamorfik + ghost. */
export const Flare: React.FC<{x: number; y: number; color?: string; size?: number; streak?: number; intensity?: number; ghosts?: boolean}> = ({
  x,
  y,
  color = '#ffcf8a',
  size = 160,
  streak = 7,
  intensity = 0.9,
  ghosts = true,
}) => {
  const id = uid(useId());
  const cx = W / 2;
  const cy = H / 2;
  const gh = [-0.35, 0.3, 0.75, 1.25];
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', mixBlendMode: 'screen'}}>
      <defs>
        <radialGradient id={`${id}c`}>
          <stop offset="0" stopColor="#fff8ea" stopOpacity="1" />
          <stop offset="0.18" stopColor={color} stopOpacity="0.85" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}s`}>
          <stop offset="0" stopColor="#fff2d8" stopOpacity="0.95" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}r`}>
          <stop offset="0.6" stopColor={color} stopOpacity="0" />
          <stop offset="0.88" stopColor={color} stopOpacity="0.5" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <g opacity={intensity}>
        <circle cx={x} cy={y} r={size} fill={`url(#${id}c)`} />
        <ellipse cx={x} cy={y} rx={size * streak} ry={size * 0.07} fill={`url(#${id}s)`} />
        <ellipse cx={x} cy={y} rx={size * 0.5} ry={size * 2.4} fill={`url(#${id}s)`} opacity={0.18} />
        {ghosts &&
          gh.map((k, i) => (
            <circle key={i} cx={x + (cx - x) * (k + 0.8)} cy={y + (cy - y) * (k + 0.8)} r={size * (0.28 + i * 0.12)} fill={`url(#${id}r)`} opacity={0.5 - i * 0.08} />
          ))}
      </g>
    </svg>
  );
};

/** Light leak film: blob oranye/merah yang menyapu pinggir frame. */
export const LightLeak: React.FC<{intensity?: number; phase?: number; colors?: [string, string, string]}> = ({intensity = 0.5, phase = 0, colors = ['#ff8a3d', '#ff4d6a', '#ffd27a']}) => {
  const t = useT() + phase;
  return (
    <div style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: intensity, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: -500 + Math.sin(t * 0.7) * 160, top: 200 + Math.cos(t * 0.5) * 220, width: 1200, height: 1500, background: `radial-gradient(closest-side, ${colors[0]}, transparent)`}} />
      <div style={{position: 'absolute', left: 500 + Math.cos(t * 0.6) * 140, top: -300 + Math.sin(t * 0.4) * 160, width: 1000, height: 1000, background: `radial-gradient(closest-side, ${colors[1]}, transparent)`, opacity: 0.7}} />
      <div style={{position: 'absolute', left: 200 + Math.sin(t * 0.9) * 200, top: 1300, width: 1000, height: 900, background: `radial-gradient(closest-side, ${colors[2]}, transparent)`, opacity: 0.55}} />
    </div>
  );
};

/** Hujan di kaca jendela: tetes yang meluncur + jejak. Area w×h lokal. */
export const GlassRain: React.FC<{w: number; h: number; n?: number; seed?: number; speed?: number; opacity?: number}> = ({w, h, n = 38, seed = 5, speed = 1, opacity = 0.8}) => {
  const t = useT();
  const q = useQ();
  const cnt = q === 0 ? Math.round(n * 0.5) : n;
  const items = [];
  for (let i = 0; i < cnt; i++) {
    const x = hash(i * 3.7 + seed) * w;
    const sp = (20 + hash(i * 1.9 + seed) * 60) * speed * (hash(i * 8 + seed) > 0.55 ? 1 : 0.15);
    const y0 = hash(i * 5.1 + seed) * h;
    const y = (y0 + sp * t + Math.sin(t * 1.3 + i) * 3 * (sp > 8 ? 1 : 0)) % h;
    const r = 2.5 + hash(i * 2.2 + seed) * 5;
    const trail = sp > 8 ? Math.min(y, 40 + hash(i) * 90) : 0;
    items.push(
      <g key={i} opacity={opacity * (0.4 + hash(i * 6.3) * 0.6)}>
        {trail > 0 && <rect x={x - r * 0.25} y={y - trail} width={r * 0.5} height={trail} fill="rgba(255,255,255,.12)" rx={r * 0.25} />}
        <ellipse cx={x} cy={y} rx={r} ry={r * 1.25} fill="rgba(210,225,240,.22)" stroke="rgba(255,255,255,.35)" strokeWidth={0.8} />
        <ellipse cx={x - r * 0.3} cy={y - r * 0.4} rx={r * 0.28} ry={r * 0.35} fill="rgba(255,255,255,.7)" />
      </g>,
    );
  }
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'hidden'}}>
      {items}
    </svg>
  );
};

/** Hujan halus di luar (garis diagonal). */
export const RainLines: React.FC<{w: number; h: number; n?: number; opacity?: number; seed?: number}> = ({w, h, n = 90, opacity = 0.35, seed = 2}) => {
  const t = useT();
  const q = useQ();
  const cnt = q === 0 ? 30 : n;
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'hidden'}}>
      {Array.from({length: cnt}).map((_, i) => {
        const sp = 900 + hash(i + seed) * 700;
        const x = (hash(i * 4.3 + seed) * (w + 200) - t * sp * 0.18) % (w + 200);
        const y = (hash(i * 2.9 + seed) * h + t * sp) % h;
        const l = 40 + hash(i * 7) * 70;
        return <line key={i} x1={(x + w + 200) % (w + 200)} y1={y} x2={((x + w + 200) % (w + 200)) - l * 0.18} y2={y + l} stroke="#cfe0ee" strokeWidth={1.3} opacity={opacity * (0.3 + hash(i * 5) * 0.7)} />;
      })}
    </svg>
  );
};

/** Kilau cahaya tipis menyapu permukaan (misalnya kaca/foto). */
export const Sheen: React.FC<{w: number; h: number; t0?: number; period?: number; opacity?: number}> = ({w, h, t0 = 0, period = 5, opacity = 0.35}) => {
  const t = useT();
  const p = (((t - t0) % period) + period) % period / period;
  const x = lerp(-0.4, 1.4, p) * w;
  return <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden', pointerEvents: 'none'}}><div style={{position: 'absolute', left: x - 90, top: -50, width: 180, height: h + 100, transform: 'rotate(18deg)', background: `linear-gradient(90deg, transparent, rgba(255,255,255,${opacity}), transparent)`}} /></div>;
};

/** Bantuan: jitter kamera genggam untuk elemen tunggal. */
export const jitter = (t: number, amt = 1, seed = 0) => ({x: vnoise(t * 1.1, seed) * amt, y: vnoise(t * 0.9, seed + 4) * amt});
export const pulse01 = (t: number, period: number) => clamp(0.5 + 0.5 * Math.sin((t / period) * Math.PI * 2));
