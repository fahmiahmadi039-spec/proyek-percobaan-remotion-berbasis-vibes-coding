import React, {createContext, useContext, useId} from 'react';
import {Sequence, useCurrentFrame} from 'remotion';

/* ───────────── Konstanta & matematika deterministik ───────────── */
export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  t = clamp(t);
  return t * t * (3 - 2 * t);
};
export const easeIO = (t: number) => {
  t = clamp(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = (t: number) => {
  t = clamp(t);
  return t * t * t;
};
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const seg = (t: number, a: number, b: number, e: (x: number) => number = easeIO) => e(ramp(t, a, b));
export const mapT = (t: number, a: number, b: number, from: number, to: number, e: (x: number) => number = easeIO) =>
  lerp(from, to, e(ramp(t, a, b)));

/** Keyframe interpolasi: kf(t, [[0,10],[4,80],[9,20]]) */
export const kf = (t: number, pts: [number, number][], e: (x: number) => number = easeIO) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (t <= pts[i][0]) {
      const [t0, v0] = pts[i - 1];
      const [t1, v1] = pts[i];
      return lerp(v0, v1, e((t - t0) / (t1 - t0)));
    }
  }
  return pts[pts.length - 1][1];
};

export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
};
/** value-noise 1D, hasil -1..1 */
export const vnoise = (x: number, seed = 0) => {
  const i = Math.floor(x);
  const f = x - i;
  const a = hash(i + seed * 17.3);
  const b = hash(i + 1 + seed * 17.3);
  return lerp(a, b, f * f * (3 - 2 * f)) * 2 - 1;
};
export const fbm = (x: number, seed = 0) => vnoise(x, seed) * 0.6 + vnoise(x * 2.1, seed + 3) * 0.3 + vnoise(x * 4.3, seed + 7) * 0.1;
export const loop = (t: number, period: number) => Math.sin((t / period) * Math.PI * 2);
/** Detak jantung lub-dub, 0..1 */
export const heartbeat = (t: number, bpm = 60) => {
  const p = 60 / bpm;
  const x = (((t % p) + p) % p) / p;
  return Math.exp(-Math.pow((x - 0.08) / 0.035, 2)) + 0.6 * Math.exp(-Math.pow((x - 0.26) / 0.04, 2));
};
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ───────────── Warna ───────────── */
export const hex2rgb = (h: string): [number, number, number] => {
  const n = parseInt(h.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const rgb2hex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
export const mix = (a: string, b: string, t: number) => {
  const A = hex2rgb(a);
  const B = hex2rgb(b);
  return rgb2hex(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t));
};
export const rgba = (h: string, a: number) => {
  const [r, g, b] = hex2rgb(h);
  return `rgba(${r},${g},${b},${a})`;
};

export const COL = {
  ink: '#05060a',
  amber: '#e0953a',
  amberDeep: '#8a4b17',
  gold: '#f4c877',
  cream: '#f3ead9',
  cool: '#7f9db3',
  coolDeep: '#16222d',
  teal: '#3f6f7c',
  dusk: '#c9704a',
  rose: '#d98d78',
};

/* ───────────── Konteks ───────────── */
/** Kualitas efek: 0 = ringan, 1 = sedang, 2 = penuh */
export const FxCtx = createContext<number>(2);
export const useQ = () => useContext(FxCtx);

export type TransType = 'cut' | 'dissolve' | 'lightwipe' | 'whip' | 'iris' | 'glitch' | 'flash' | 'dip';
export type TransDef = {type: TransType; dur: number; ox?: number; oy?: number};
export const SceneCtx = createContext<{dur: number; tin?: TransDef; tout?: TransDef}>({dur: 10});

export const useT = () => useCurrentFrame() / FPS;

/** Menampilkan anak hanya pada jendela waktu [a,b); waktu lokal anak dimulai dari 0. */
export const Shot: React.FC<{a: number; b: number; fi?: number; fo?: number; children: React.ReactNode}> = ({a, b, fi = 0, fo = 0, children}) => {
  const t = useT();
  if (t < a - 0.0001 || t >= b) return null;
  const o = Math.min(fi > 0 ? ramp(t, a, a + fi) : 1, fo > 0 ? 1 - ramp(t, b - fo, b) : 1);
  return (
    <Sequence from={Math.round(a * FPS)} durationInFrames={Math.max(1, Math.round((b - a) * FPS))} layout="none">
      <div style={{position: 'absolute', inset: 0, opacity: o}}>{children}</div>
    </Sequence>
  );
};

/* ───────────── Kamera 2.5D ───────────── */
export type Cam = {x: number; y: number; z: number; r: number; focus: number; ap: number};
const CamCtx = createContext<Cam>({x: 0, y: 0, z: 1, r: 0, focus: 1, ap: 0});

/**
 * CameraRig: x,y (px), z = zoom/dolly, r = roll (derajat),
 * focus = kedalaman bidang fokus, ap = bukaan (blur px per satuan jarak fokus).
 * hand = intensitas handheld halus.
 */
export const CameraRig: React.FC<{cam: Partial<Cam>; hand?: number; children: React.ReactNode}> = ({cam, hand = 0, children}) => {
  const t = useT();
  const hx = hand ? fbm(t * 0.9, 1) * 14 * hand : 0;
  const hy = hand ? fbm(t * 0.8, 2) * 11 * hand : 0;
  const hr = hand ? fbm(t * 0.6, 3) * 0.35 * hand : 0;
  const c: Cam = {x: 0, y: 0, z: 1, r: 0, focus: 1, ap: 0, ...cam};
  c.x += hx;
  c.y += hy;
  c.r += hr;
  return (
    <CamCtx.Provider value={c}>
      <div style={{position: 'absolute', inset: 0, transform: `rotate(${c.r}deg)`, transformOrigin: '50% 50%'}}>{children}</div>
    </CamCtx.Provider>
  );
};

/**
 * Layer: d = kedalaman paralaks (0 jauh … 1 bidang aktor … 1.6 latar depan).
 * Blur otomatis dari selisih terhadap bidang fokus (rack focus).
 */
export const Layer: React.FC<{
  d?: number;
  blur?: number;
  opacity?: number;
  blend?: React.CSSProperties['mixBlendMode'];
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({d = 1, blur = 0, opacity = 1, blend, style, children}) => {
  const c = useContext(CamCtx);
  const q = useQ();
  const b = blur + (q > 0 ? Math.min(40, Math.abs(d - c.focus) * c.ap) : 0);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: W,
        height: H,
        transform: `translate(${-c.x * d}px, ${-c.y * d}px) scale(${1 + (c.z - 1) * d})`,
        transformOrigin: '50% 50%',
        filter: b > 0.3 ? `blur(${b.toFixed(2)}px)` : undefined,
        opacity,
        mixBlendMode: blend,
        willChange: 'transform',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/* ───────────── Color grade ───────────── */
export type Grade = {tint: string; tintA: number; blend: string; contrast: number; sat: number; bright: number; lift: string; liftA: number};
export const GRADE: Record<string, Grade> = {
  amber: {tint: '#e08a2e', tintA: 0.3, blend: 'soft-light', contrast: 1.08, sat: 1.04, bright: 1.0, lift: '#2a1608', liftA: 0.1},
  golden: {tint: '#f0b45a', tintA: 0.26, blend: 'soft-light', contrast: 1.05, sat: 1.08, bright: 1.02, lift: '#2b1a0b', liftA: 0.07},
  cool: {tint: '#5f87a6', tintA: 0.34, blend: 'soft-light', contrast: 1.1, sat: 0.82, bright: 0.98, lift: '#0b1520', liftA: 0.12},
  desat: {tint: '#b49a7c', tintA: 0.22, blend: 'soft-light', contrast: 1.04, sat: 0.62, bright: 1.0, lift: '#1b1612', liftA: 0.1},
  hour: {tint: '#ffb25a', tintA: 0.34, blend: 'soft-light', contrast: 1.06, sat: 1.1, bright: 1.03, lift: '#2d170a', liftA: 0.06},
  night: {tint: '#3d5f82', tintA: 0.4, blend: 'soft-light', contrast: 1.14, sat: 0.78, bright: 0.96, lift: '#070d16', liftA: 0.12},
  black: {tint: '#000000', tintA: 0, blend: 'normal', contrast: 1, sat: 1, bright: 1, lift: '#000000', liftA: 0},
};
export const mixGrade = (a: Grade, b: Grade, k: number): Grade => ({
  tint: mix(a.tint, b.tint, k),
  tintA: lerp(a.tintA, b.tintA, k),
  blend: k < 0.5 ? a.blend : b.blend,
  contrast: lerp(a.contrast, b.contrast, k),
  sat: lerp(a.sat, b.sat, k),
  bright: lerp(a.bright, b.bright, k),
  lift: mix(a.lift, b.lift, k),
  liftA: lerp(a.liftA, b.liftA, k),
});

/* ───────────── Stage: satu scene = transisi + grade + efek lensa ───────────── */
export const Stage: React.FC<{
  grade: Grade;
  children: React.ReactNode;
  ca?: number; // chromatic aberration (px)
  glitch?: number; // displacement (px)
  blur?: number; // motion blur horizontal (px)
  vig?: number; // vignette tambahan 0..1
  heart?: number; // denyut vignette 0..1
  bg?: string;
}> = ({grade, children, ca = 0, glitch = 0, blur = 0, vig = 0.35, heart = 0, bg = '#05060a'}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const {dur, tin, tout} = useContext(SceneCtx);
  const q = useQ();
  const id = 'f' + useId().replace(/[^a-zA-Z0-9]/g, '');

  const pin = tin && tin.dur > 0 ? ramp(t, 0, tin.dur) : 1;
  const pout = tout && t > dur ? ramp(t, dur, dur + tout.dur) : 0;
  let opacity = 1;
  let tx = 0;
  let mo = blur;
  let gl = glitch;
  let flash = 0;
  let mask: string | undefined;
  let bar: React.ReactNode = null;

  if (tin && pin < 1) {
    switch (tin.type) {
      case 'dissolve':
        opacity = smooth(pin);
        break;
      case 'dip':
        opacity = ramp(pin, 0.45, 1);
        break;
      case 'whip':
        tx = (1 - easeIO(pin)) * W;
        mo = Math.max(mo, Math.sin(Math.PI * pin) * 70 + (1 - pin) * 20);
        break;
      case 'lightwipe': {
        const x = lerp(-25, 135, easeIO(pin));
        mask = `linear-gradient(104deg, #000 ${x - 14}%, transparent ${x + 10}%)`;
        bar = (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              mixBlendMode: 'screen',
              background: `linear-gradient(104deg, transparent ${x - 9}%, rgba(255,226,170,.85) ${x - 1}%, rgba(255,246,225,.95) ${x}%, rgba(255,214,150,.5) ${x + 3}%, transparent ${x + 11}%)`,
              opacity: Math.sin(Math.PI * clamp(pin * 1.0)) ,
            }}
          />
        );
        break;
      }
      case 'iris': {
        const ox = tin.ox ?? W / 2;
        const oy = tin.oy ?? H / 2;
        const r = easeIO(pin) * 2700;
        mask = `radial-gradient(circle at ${ox}px ${oy}px, #000 ${Math.max(0, r - 70)}px, transparent ${r + 70}px)`;
        bar = (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              mixBlendMode: 'screen',
              background: `radial-gradient(circle at ${ox}px ${oy}px, transparent ${Math.max(0, r - 90)}px, rgba(255,230,190,.55) ${r}px, transparent ${r + 90}px)`,
              opacity: Math.sin(Math.PI * pin),
            }}
          />
        );
        break;
      }
      case 'glitch':
        opacity = hash(f * 1.7 + 3) < pin * 1.2 ? 1 : 0;
        gl = Math.max(gl, (1 - pin) * 90 * (hash(f * 3.1) > 0.4 ? 1 : 0.2));
        break;
      case 'flash':
        flash = Math.pow(1 - pin, 2);
        break;
      default:
        break;
    }
  }
  if (tout && pout > 0) {
    if (tout.type === 'whip') {
      tx = -easeIO(pout) * W;
      mo = Math.max(mo, Math.sin(Math.PI * pout) * 70 + pout * 20);
    } else if (tout.type === 'dip') {
      opacity *= 1 - ramp(pout, 0, 0.55);
    }
  }

  const caOn = (q >= 2 && ca > 0.25) || (q >= 1 && ca > 1.6);
  const needFx = q > 0 && (caOn || gl > 0.6 || mo > 0.6);
  let prev = 'SourceGraphic';
  const fxNodes: React.ReactNode[] = [];
  if (needFx && gl > 0.6) {
    fxNodes.push(<feTurbulence key="t" type="fractalNoise" baseFrequency="0.002 0.085" numOctaves={1} seed={f % 97} result="n" />);
    fxNodes.push(<feDisplacementMap key="d" in={prev} in2="n" scale={gl} xChannelSelector="R" yChannelSelector="G" result="d" />);
    prev = 'd';
  }
  if (needFx && mo > 0.6) {
    fxNodes.push(<feGaussianBlur key="m" in={prev} stdDeviation={`${mo.toFixed(1)} 0`} result="m" />);
    prev = 'm';
  }
  if (needFx && caOn) {
    fxNodes.push(
      <feColorMatrix key="r" in={prev} type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />,
      <feOffset key="ro" in="r" dx={ca} dy={0} result="ro" />,
      <feColorMatrix key="g" in={prev} type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />,
      <feColorMatrix key="b" in={prev} type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />,
      <feOffset key="bo" in="b" dx={-ca} dy={0} result="bo" />,
      <feBlend key="rg" in="ro" in2="g" mode="screen" result="rg" />,
      <feBlend key="rgb" in="rg" in2="bo" mode="screen" />,
    );
  }

  const beat = heart > 0 ? heart * heartbeat(t, 62) : 0;
  const vigA = clamp(vig + beat * 0.35, 0, 0.95);
  const cssFilter = `contrast(${grade.contrast}) saturate(${grade.sat}) brightness(${grade.bright})${needFx ? ` url(#${id})` : ''}`;

  return (
    <>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'hidden',
          opacity,
          transform: tx ? `translateX(${tx}px)` : undefined,
          WebkitMaskImage: mask,
          maskImage: mask,
          background: bg,
        }}
      >
        {needFx && (
          <svg width={0} height={0} style={{position: 'absolute'}}>
            <defs>
              <filter id={id} x="-4%" y="-4%" width="108%" height="108%" colorInterpolationFilters="sRGB">
                {fxNodes}
              </filter>
            </defs>
          </svg>
        )}
        <div style={{position: 'absolute', inset: 0, filter: cssFilter}}>
          {children}
          <div style={{position: 'absolute', inset: 0, background: grade.tint, opacity: grade.tintA, mixBlendMode: grade.blend as React.CSSProperties['mixBlendMode']}} />
          <div style={{position: 'absolute', inset: 0, background: grade.lift, opacity: grade.liftA, mixBlendMode: 'lighten'}} />
        </div>
        <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 75% 62% at 50% 50%, rgba(0,0,0,0) 38%, rgba(0,0,0,${vigA}) 100%)`}} />
        {flash > 0.01 && <div style={{position: 'absolute', inset: 0, background: '#fff6e6', opacity: flash * 0.9}} />}
      </div>
      {bar}
    </>
  );
};

/* ───────────── Film look global: grain, scratches, weave, letterbox ───────────── */
let noiseURL = '';
const getNoise = () => {
  if (noiseURL || typeof document === 'undefined') return noiseURL;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  if (!x) return '';
  const d = x.createImageData(256, 256);
  const r = rng(20261212);
  for (let i = 0; i < 65536; i++) {
    const v = Math.floor(r() * 255);
    d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v;
    d.data[i * 4 + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  noiseURL = c.toDataURL();
  return noiseURL;
};

export const Film: React.FC<{grain?: number; bars?: number}> = ({grain = 0.14, bars = 110}) => {
  const f = useCurrentFrame();
  const q = useQ();
  const jx = Math.floor(hash(f * 1.31) * 256);
  const jy = Math.floor(hash(f * 2.17 + 5) * 256);
  const flick = (vnoise(f * 0.9, 4) + 1) * 0.5 * 0.035;
  const sc = hash(Math.floor(f / 2) * 3.7) > 0.965;
  const scx = hash(Math.floor(f / 2) * 9.1) * W;
  return (
    <>
      <div style={{position: 'absolute', inset: 0, background: '#000', opacity: flick, pointerEvents: 'none'}} />
      {q > 0 && grain > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${getNoise()})`,
            backgroundSize: '320px 320px',
            backgroundPosition: `${jx}px ${jy}px`,
            mixBlendMode: 'overlay',
            opacity: grain,
            pointerEvents: 'none',
          }}
        />
      )}
      {q > 1 && sc && <div style={{position: 'absolute', left: scx, top: 0, width: 1.5, height: H, background: 'rgba(255,240,215,.22)'}} />}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: bars, background: '#000'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: bars, background: '#000'}} />
    </>
  );
};
