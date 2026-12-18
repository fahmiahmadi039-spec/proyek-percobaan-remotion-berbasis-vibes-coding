import React, {createContext, useContext, useId} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Cue} from './script';

export const W = 1080;
export const H = 1920;
export const FONT = "'Montserrat', 'Helvetica Neue', Arial, sans-serif";

export const C = {
  bg0: '#05060b',
  bg1: '#0b1b38',
  brown0: '#12080a',
  brown1: '#2c1410',
  warm: '#ff8a3d',
  red: '#ff3d3d',
  cool: '#4aa8ff',
  cyan: '#8fe3ff',
  text: '#f4f1ea',
  sil: '#0b0d14',
  skin: '#9b6a48',
};

// ---------- waktu & easing (semua deterministik per frame) ----------
export const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return f / fps;
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export const ease = (
  t: number,
  a: number,
  b: number,
  from = 0,
  to = 1,
  fn: (x: number) => number = Easing.inOut(Easing.cubic),
) =>
  interpolate(t, [a, b], [from, to], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: fn,
  });

export const easeOut = Easing.out(Easing.cubic);
export const easeIn = Easing.in(Easing.cubic);

/** sinus mulus dengan periode p detik */
export const loop = (t: number, p: number, phase = 0) => Math.sin((t / p + phase) * Math.PI * 2);

/** pseudo-random deterministik 0..1 */
export const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------- kamera & parallax ----------
export type Cam = {x: number; y: number; s: number};
const CamCtx = createContext<Cam>({x: 0, y: 0, s: 1});

export const Camera: React.FC<{cam: Cam; children: React.ReactNode}> = ({cam, children}) => (
  <CamCtx.Provider value={cam}>
    <AbsoluteFill>{children}</AbsoluteFill>
  </CamCtx.Provider>
);

/** d: 0.3 latar jauh, 1 objek utama, 1.5 objek depan */
export const Layer: React.FC<{d: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({
  d,
  children,
  style,
}) => {
  const c = useContext(CamCtx);
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${-c.x * d}px, ${-c.y * d}px) scale(${1 + (c.s - 1) * d})`,
        transformOrigin: '50% 50%',
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// ---------- latar: gradasi, kabut, partikel ----------
export const Backdrop: React.FC<{top: string; bottom: string; t: number; fog?: string}> = ({
  top,
  bottom,
  t,
  fog = 'rgba(120,150,210,0.10)',
}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)`}}>
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: -300 + i * 480 + loop(t, 5 + i, i * 0.31) * 90,
          top: 500 + i * 380 + loop(t, 6 - i * 0.5, i * 0.17) * 60,
          width: 900,
          height: 520,
          borderRadius: '50%',
          background: `radial-gradient(closest-side, ${fog}, rgba(0,0,0,0))`,
        }}
      />
    ))}
  </AbsoluteFill>
);

export const Particles: React.FC<{t: number; n?: number; color?: string; period?: number; seed?: number}> = ({
  t,
  n = 36,
  color = 'rgba(244,241,234,0.5)',
  period = 6,
  seed = 0,
}) => (
  <AbsoluteFill>
    {Array.from({length: n}).map((_, i) => {
      const sp = 0.5 + rnd(i + seed + 9) * 0.8;
      const y = 1 - ((rnd(i + seed) + (t / period) * sp) % 1);
      const x = rnd(i + seed + 3) * W + loop(t, 4 + rnd(i) * 3, rnd(i + 5)) * 22;
      const r = 1.5 + rnd(i + seed + 7) * 3;
      const tw = 0.4 + 0.6 * (0.5 + 0.5 * loop(t, 2 + rnd(i + 2) * 2, rnd(i + 4)));
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x,
            top: y * H,
            width: r * 2,
            height: r * 2,
            borderRadius: '50%',
            background: color,
            opacity: tw * 0.7,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

// ---------- siluet manusia ----------
export const Person: React.FC<{
  x: number; // tengah horizontal (px)
  y: number; // garis kaki (px)
  h: number; // tinggi (px)
  rim: string;
  side?: 'l' | 'r' | 'both';
  op?: number;
  fill?: string;
  glow?: number;
}> = ({x, y, h, rim, side = 'both', op = 1, fill = C.sil, glow = 0.5}) => {
  const id = useId().replace(/:/g, '');
  const w = (h * 200) / 420;
  const body = 'M22 420 L30 252 Q34 180 78 162 L122 162 Q166 180 170 252 L178 420 Z';
  const clipRect = side === 'l' ? {x: 0, w: 104} : side === 'r' ? {x: 96, w: 104} : {x: 0, w: 200};
  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 200 420"
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y - h,
        opacity: op,
        overflow: 'visible',
        filter: `drop-shadow(0 0 ${14 * glow}px ${rim})`,
      }}
    >
      <defs>
        <clipPath id={`c${id}`}>
          <rect x={clipRect.x} y={0} width={clipRect.w} height={420} />
        </clipPath>
      </defs>
      <rect x={88} y={126} width={24} height={44} fill={fill} />
      <ellipse cx={100} cy={88} rx={34} ry={42} fill={fill} />
      <path d={body} fill={fill} />
      <g clipPath={`url(#c${id})`} fill="none" stroke={rim} strokeWidth={4} strokeLinejoin="round">
        <ellipse cx={100} cy={88} rx={34} ry={42} />
        <path d={body} />
      </g>
    </svg>
  );
};

// ---------- transisi cahaya ----------
export const LightWipe: React.FC<{p: number; x?: number; y?: number}> = ({p, x = W / 2, y = 900}) => {
  if (p <= 0.001) return null;
  const r = p * 1500;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: x - r,
          top: y - r,
          width: r * 2,
          height: r * 2,
          borderRadius: '50%',
          background:
            'radial-gradient(closest-side, rgba(214,244,255,0.95) 0%, rgba(74,168,255,0.55) 42%, rgba(11,27,56,1) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

export const Flash: React.FC<{t: number; at: number; dur?: number; color?: string; max?: number}> = ({
  t,
  at,
  dur = 0.35,
  color = '#ffffff',
  max = 0.7,
}) => {
  const o = t < at ? 0 : max * (1 - ease(t, at, at + dur, 0, 1, easeOut));
  if (o <= 0.002) return null;
  return <AbsoluteFill style={{background: color, opacity: o}} />;
};

// ---------- teks ----------
export const BigText: React.FC<{
  t: number;
  start: number;
  end: number;
  y: number;
  lines: {text: string; color?: string; at?: number}[];
  size?: number;
}> = ({t, start, end, y, lines, size = 84}) => {
  if (t < start || t > end + 0.05) return null;
  const outer = ease(t, start, start + 0.5) * (1 - ease(t, end - 0.7, end));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', opacity: outer}}>
      {lines.map((l, i) => {
        const s = l.at ?? start + i * 0.4;
        const k = ease(t, s, s + 1.0, 0, 1, easeOut);
        const col = l.color ?? C.text;
        return (
          <div
            key={i}
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: size,
              lineHeight: 1.15,
              letterSpacing: mix(30, 10, k),
              color: col,
              opacity: k,
              filter: `blur(${(1 - k) * 10}px)`,
              textShadow: `0 0 36px ${col}66`,
            }}
          >
            {l.text}
          </div>
        );
      })}
    </div>
  );
};

/** Subtitle narasi: kata muncul satu per satu sesuai ucapan. */
export const Subs: React.FC<{cues: Cue[]; t: number}> = ({cues, t}) => {
  const cue = cues.find((c) => t >= c.start - 0.1 && t < c.end + 0.55);
  if (!cue) return null;
  const words = cue.text.split(' ');
  const total = cue.text.length;
  let acc = 0;
  const op = ease(t, cue.start - 0.1, cue.start + 0.15) * (1 - ease(t, cue.end + 0.15, cue.end + 0.55));
  return (
    <div
      style={{
        position: 'absolute',
        left: 50,
        right: 50,
        top: 1390,
        display: 'flex',
        justifyContent: 'center',
        opacity: op,
      }}
    >
      <div
        style={{
          background: 'rgba(3,4,8,0.62)',
          borderRadius: 18,
          padding: '26px 34px',
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 46,
          lineHeight: 1.38,
          color: C.text,
          textAlign: 'center',
        }}
      >
        {words.map((w, i) => {
          const s = cue.start + (acc / total) * (cue.end - cue.start) * 0.9;
          acc += w.length + 1;
          const o = ease(t, s, s + 0.18);
          return (
            <span key={i} style={{display: 'inline-block', marginRight: '0.26em', opacity: o, transform: `translateY(${(1 - o) * 8}px)`}}>
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------- film look ----------
export const Film: React.FC<{lb?: number; children?: React.ReactNode}> = ({lb = 110, children}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {children}
      {/* color grade: sedikit teal pada bayangan, hangat pada highlight */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,40,70,0.10), rgba(60,30,10,0.08))', mixBlendMode: 'soft-light'}} />
      {/* vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.72) 100%)'}} />
      {/* grain: seed berganti tiap frame, deterministik */}
      <AbsoluteFill style={{opacity: 0.13, mixBlendMode: 'overlay'}}>
        <svg width={W} height={H}>
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 9} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width={W} height={H} filter="url(#grain)" />
        </svg>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: lb, background: '#000'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: lb, background: '#000'}} />
    </AbsoluteFill>
  );
};

/** whip pan: p 0..1 -> translate & blur */
export const whipStyle = (p: number, dir: 1 | -1): React.CSSProperties => ({
  transform: `translateX(${dir * p * 1700}px)`,
  filter: p > 0.01 ? `blur(${p * 26}px)` : undefined,
});
