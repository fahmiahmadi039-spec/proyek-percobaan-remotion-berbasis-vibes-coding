import React, {createContext, useContext, useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';

export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const C = {
  navy: '#0b1424',
  navy2: '#142238',
  navy3: '#1d3150',
  deep: '#070b14',
  amber: '#f4b95a',
  amberHot: '#ffd58a',
  amberDim: '#a8742a',
  cream: '#f4f1ea',
  teal: '#4f8a94',
  tealLite: '#8cc3cb',
  tealDark: '#12303a',
  skin: '#a8734a',
  skinDark: '#7d5232',
  sil: '#0e1220',
  hood: '#26385c',
};

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const ease = (t: number) => {
  t = clamp(t);
  return t * t * (3 - 2 * t);
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = (t: number) => Math.pow(clamp(t), 2.2);
export const loop = (t: number, p: number, ph = 0) => Math.sin((2 * Math.PI * t) / p + ph);
export const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const mod = (a: number, n: number) => ((a % n) + n) % n;
export const useT = () => useCurrentFrame() / FPS;

// ---------------------------------------------------------------- font gate
export const FontGate: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [h] = useState(() => delayRender('fonts', {timeoutInMilliseconds: 90000}));
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      setOk(true);
      continueRender(h);
    };
    const attempt = (n: number) => {
      const load = (w: string, f: string) => new FontFace('Montserrat', `url(${staticFile(f)})`, {weight: w}).load();
      let to: any = setTimeout(() => {
        to = null;
        if (n < 6) attempt(n + 1);
        else finish();
      }, 6000);
      Promise.all([load('600', 'fonts/montserrat-latin-600-normal.woff2'), load('800', 'fonts/montserrat-latin-800-normal.woff2')])
        .then((fs) => {
          if (to === null || done) return;
          clearTimeout(to);
          fs.forEach((f) => (document as any).fonts.add(f));
          finish();
        })
        .catch(() => {
          if (to !== null) clearTimeout(to);
          if (n < 6) setTimeout(() => attempt(n + 1), 500);
          else finish();
        });
    };
    attempt(0);
  }, [h]);
  return ok ? <>{children}</> : null;
};

// ---------------------------------------------------------------- camera
export type Cam = {x: number; y: number; s: number};
export type CamKey = [number, number, number, number]; // t, x, y, scale
const CamCtx = createContext<Cam>({x: 0, y: 0, s: 1});
const DurCtx = createContext<number>(10);

export const camAt = (keys: CamKey[], t: number): Cam => {
  if (t <= keys[0][0]) return {x: keys[0][1], y: keys[0][2], s: keys[0][3]};
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t <= b[0]) {
      const e = ease((t - a[0]) / Math.max(0.0001, b[0] - a[0]));
      return {x: lerp(a[1], b[1], e), y: lerp(a[2], b[2], e), s: lerp(a[3], b[3], e)};
    }
  }
  const l = keys[keys.length - 1];
  return {x: l[1], y: l[2], s: l[3]};
};

export const useCam = () => useContext(CamCtx);

export const Layer: React.FC<{d: number; children: React.ReactNode; blur?: number; style?: React.CSSProperties}> = ({
  d,
  children,
  blur = 0,
  style,
}) => {
  const c = useContext(CamCtx);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: W,
        height: H,
        transform: `translate(${-c.x * d}px, ${-c.y * d}px) scale(${1 + (c.s - 1) * d})`,
        transformOrigin: '540px 960px',
        filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- atmosphere
export const Fog: React.FC<{t: number; color?: string; opacity?: number; y?: number}> = ({
  t,
  color = '120,160,200',
  opacity = 0.12,
  y = 1100,
}) => (
  <div style={{position: 'absolute', inset: -200}}>
    {[0, 1, 2].map((i) => {
      const P = [5, 6, 4][i];
      const cx = 540 + 200 + loop(t, P, i * 2) * (180 + i * 40) + (i - 1) * 300;
      const cy = y + loop(t, P + 1, i) * 60 + i * 80;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: cx - 520,
            top: cy - 260,
            width: 1040,
            height: 520,
            borderRadius: '50%',
            background: `radial-gradient(ellipse at center, rgba(${color},${opacity}) 0%, rgba(${color},0) 70%)`,
          }}
        />
      );
    })}
  </div>
);

export const Motes: React.FC<{t: number; n?: number; color?: string; seed?: number; size?: number; area?: [number, number, number, number]}> = ({
  t,
  n = 28,
  color = '255,220,160',
  seed = 1,
  size = 5,
  area = [0, 0, W, H],
}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: n}).map((_, i) => {
      const P = 4 + rnd(i + seed) * 2;
      const x = area[0] + rnd(i * 3 + seed) * area[2] + loop(t, P, i) * 30;
      const y = area[1] + mod(rnd(i * 7 + seed) * area[3] - t * (6 + rnd(i + 9) * 14), area[3]);
      const o = 0.15 + 0.35 * (0.5 + 0.5 * loop(t, P, i * 1.7));
      const r = size * (0.4 + rnd(i * 11 + seed));
      return <circle key={i} cx={x} cy={y} r={r} fill={`rgba(${color},${o})`} />;
    })}
  </svg>
);

export const Beam: React.FC<{x: number; y: number; angle: number; spread?: number; len?: number; color?: string; opacity?: number}> = ({
  x,
  y,
  angle,
  spread = 18,
  len = 1800,
  color = '255,214,140',
  opacity = 0.22,
}) => {
  const a1 = ((angle - spread / 2) * Math.PI) / 180;
  const a2 = ((angle + spread / 2) * Math.PI) / 180;
  const p = `${x},${y} ${x + Math.cos(a1) * len},${y + Math.sin(a1) * len} ${x + Math.cos(a2) * len},${y + Math.sin(a2) * len}`;
  const id = `bg${Math.round(x)}${Math.round(y)}${Math.round(angle)}`;
  const ex = x + Math.cos(((angle) * Math.PI) / 180) * len;
  const ey = y + Math.sin(((angle) * Math.PI) / 180) * len;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x} y1={y} x2={ex} y2={ey}>
          <stop offset="0" stopColor={`rgba(${color},${opacity})`} />
          <stop offset="1" stopColor={`rgba(${color},0)`} />
        </linearGradient>
      </defs>
      <polygon points={p} fill={`url(#${id})`} />
    </svg>
  );
};

export const Glow: React.FC<{x: number; y: number; r: number; color?: string; opacity?: number}> = ({
  x,
  y,
  r,
  color = '255,200,120',
  opacity = 0.5,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: '50%',
      background: `radial-gradient(circle, rgba(${color},${opacity}) 0%, rgba(${color},0) 70%)`,
    }}
  />
);

export const Bg: React.FC<{c1?: string; c2?: string; angle?: number}> = ({c1 = '#0b1b38', c2 = '#05060b', angle = 180}) => (
  <div style={{position: 'absolute', inset: -300, background: `linear-gradient(${angle}deg, ${c1} 0%, ${c2} 100%)`}} />
);

// ---------------------------------------------------------------- Raka
export const Raka: React.FC<{
  x: number;
  y: number;
  s?: number;
  view?: 'front' | 'back';
  brow?: number;
  mouth?: number;
  look?: number;
  blinkT?: number;
  rim?: string;
  rimSide?: 'r' | 'l';
  flip?: boolean;
  bob?: number;
  light?: number; // 0..1 warm fill on face
}> = ({x, y, s = 1, view = 'front', brow = 0, mouth = 0, look = 0, blinkT, rim = C.amber, rimSide = 'r', flip = false, bob = 0, light = 0}) => {
  const blink = blinkT === undefined ? 0 : mod(blinkT, 4.3) < 0.14 ? 1 : 0;
  const rid = `rim${rim.replace('#', '')}${rimSide}`;
  const lx = look * 22;
  const eyeY = 236;
  const b = brow;
  const browL = `M${142 + lx} ${208 - b * 6 + (b < 0 ? 0 : 0)} Q${165 + lx} ${200 - b * 8} ${188 + lx} ${210 + b * (b < 0 ? 6 : -4) - (b < 0 ? 12 : 0) * 0}`;
  const browR = `M${212 + lx} ${210 + b * (b < 0 ? 6 : -4) - (b < 0 ? 12 : 0) * 0} Q${235 + lx} ${200 - b * 8} ${258 + lx} ${208 - b * 6}`;
  const m = mouth;
  const mouthP = `M${172 + lx * 0.8} 296 Q${200 + lx * 0.8} ${296 + m * 16} ${228 + lx * 0.8} 296`;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - 200 * s,
        top: y - 520 * s + bob,
        width: 400,
        height: 520,
        transform: `scale(${flip ? -s : s}, ${s})`,
        transformOrigin: '200px 520px',
      }}
    >
      <svg width={400} height={520} viewBox="0 0 400 520" style={{overflow: 'visible'}}>
        <defs>
          <linearGradient id={rid} gradientUnits="userSpaceOnUse" x1={rimSide === 'r' ? 130 : 270} y1="0" x2={rimSide === 'r' ? 330 : 70} y2="0">
            <stop offset="0" stopColor={rim} stopOpacity="0" />
            <stop offset="0.65" stopColor={rim} stopOpacity="0.05" />
            <stop offset="1" stopColor={rim} stopOpacity="1" />
          </linearGradient>
          <linearGradient id="faceShade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#0b1424" stopOpacity="0.42" />
            <stop offset="0.6" stopColor="#0b1424" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* hood + body */}
        <path d="M14 520 C 20 420, 78 382, 140 366 L 260 366 C 322 382, 380 420, 386 520 Z" fill={view === 'back' ? C.sil : C.hood} />
        <path d="M14 520 C 20 420, 78 382, 140 366 L 260 366 C 322 382, 380 420, 386 520" fill="none" stroke={`url(#${rid})`} strokeWidth="5" />
        {view === 'back' ? (
          <>
            <ellipse cx="200" cy="344" rx="92" ry="48" fill={C.sil} />
            <ellipse cx="200" cy="228" rx="84" ry="102" fill="#0d1019" />
            <ellipse cx="200" cy="228" rx="84" ry="102" fill="none" stroke={`url(#${rid})`} strokeWidth="5" />
            <path d="M120 210 C 130 140, 270 140, 280 210" fill="none" stroke="#161b2a" strokeWidth="3" />
          </>
        ) : (
          <>
            <path d="M150 366 C 150 330, 250 330, 250 366 Z" fill={C.skinDark} />
            <path d="M138 372 Q200 410 262 372" fill="none" stroke="#0b1424" strokeOpacity="0.5" strokeWidth="6" />
            <ellipse cx={122 + lx * 0.2} cy="240" rx="13" ry="22" fill={C.skinDark} />
            <ellipse cx={278 + lx * 0.2} cy="240" rx="13" ry="22" fill={C.skin} />
            <ellipse cx={200 + lx * 0.25} cy="232" rx="80" ry="96" fill={C.skin} />
            <ellipse cx={200 + lx * 0.25} cy="232" rx="80" ry="96" fill="url(#faceShade)" />
            {light > 0 && <ellipse cx={200 + lx * 0.25} cy="260" rx="70" ry="70" fill={`rgba(255,196,120,${light * 0.18})`} />}
            {/* hair */}
            <path
              d={`M${116 + lx * 0.25} 218 C ${110 + lx * 0.25} 120, ${176 + lx * 0.25} 100, ${206 + lx * 0.25} 102 C ${258 + lx * 0.25} 102, ${296 + lx * 0.25} 134, ${286 + lx * 0.25} 218 C ${272 + lx * 0.25} 176, ${240 + lx * 0.25} 160, ${200 + lx * 0.25} 160 C ${160 + lx * 0.25} 160, ${130 + lx * 0.25} 178, ${116 + lx * 0.25} 218 Z`}
              fill="#0d0f18"
            />
            <path
              d={`M${116 + lx * 0.25} 218 C ${110 + lx * 0.25} 120, ${176 + lx * 0.25} 100, ${206 + lx * 0.25} 102 C ${258 + lx * 0.25} 102, ${296 + lx * 0.25} 134, ${286 + lx * 0.25} 218`}
              fill="none"
              stroke={`url(#${rid})`}
              strokeWidth="4"
            />
            {/* face */}
            <path d={browL} stroke="#1a0f0a" strokeWidth="7" strokeLinecap="round" fill="none" />
            <path d={browR} stroke="#1a0f0a" strokeWidth="7" strokeLinecap="round" fill="none" />
            {[165, 235].map((ex, i) => (
              <g key={i}>
                <ellipse cx={ex + lx} cy={eyeY} rx={10 - Math.abs(look) * (i === (look > 0 ? 1 : 0) ? 3 : 0)} ry={blink ? 1.5 : 12} fill="#150b07" />
                {!blink && <circle cx={ex + lx + 3 + look * 2} cy={eyeY - 4} r="3" fill="#f4f1ea" fillOpacity="0.85" />}
              </g>
            ))}
            <path d={`M${200 + lx} 250 Q${205 + lx} 270 ${196 + lx} 274`} stroke={C.skinDark} strokeWidth="5" strokeLinecap="round" fill="none" />
            <path d={mouthP} stroke="#2a130b" strokeWidth="6" strokeLinecap="round" fill="none" />
            <ellipse cx={200 + lx * 0.25} cy="232" rx="80" ry="96" fill="none" stroke={`url(#${rid})`} strokeWidth="4" />
          </>
        )}
      </svg>
    </div>
  );
};

// ---------------------------------------------------------------- simple silhouette person (supporting cast)
export const Person: React.FC<{x: number; y: number; s?: number; color?: string; rim?: string; hair?: string; glasses?: boolean; nod?: number; tall?: boolean}> = ({
  x,
  y,
  s = 0.5,
  color = '#141c2e',
  rim = C.amber,
  hair = '#0b0d14',
  glasses = false,
  nod = 0,
  tall = false,
}) => (
  <div style={{position: 'absolute', left: x - 120 * s, top: y - 300 * s, width: 240, height: 300, transform: `scale(${s})`, transformOrigin: '120px 300px'}}>
    <svg width={240} height={300} viewBox="0 0 240 300" style={{overflow: 'visible'}}>
      <path d="M10 300 C 14 230, 50 208, 84 200 L 156 200 C 190 208, 226 230, 230 300 Z" fill={color} stroke={rim} strokeOpacity="0.55" strokeWidth="3" />
      <g transform={`translate(0 ${nod})`}>
        <rect x="104" y="170" width="32" height="40" fill={C.skinDark} />
        <ellipse cx="120" cy="130" rx="48" ry={tall ? 60 : 54} fill="#7a5336" />
        <path d="M72 124 C 70 70, 110 62, 124 64 C 156 64, 176 82, 170 124 C 160 100, 144 94, 120 94 C 98 94, 80 104, 72 124 Z" fill={hair} />
        {glasses && (
          <g stroke="#e8e2d0" strokeWidth="3" fill="none" opacity="0.9">
            <circle cx="100" cy="132" r="13" />
            <circle cx="140" cy="132" r="13" />
            <path d="M113 132 H127" />
          </g>
        )}
        <ellipse cx="120" cy="130" rx="48" ry={tall ? 60 : 54} fill="none" stroke={rim} strokeOpacity="0.5" strokeWidth="3" />
      </g>
    </svg>
  </div>
);

// ---------------------------------------------------------------- text
export const KW: React.FC<{
  t: number;
  a: number;
  text: string;
  y: number;
  size?: number;
  color?: string;
  track?: number;
  b?: number;
  x?: number;
  w?: number;
  weight?: number;
}> = ({t, a, text, y, size = 84, color = C.cream, track = 8, b, x = 540, w = 940, weight = 800}) => {
  const dur = useContext(DurCtx);
  const end = b ?? dur - 1.0;
  const o = ease(seg(t, a, a + 0.55)) * (1 - ease(seg(t, end, end + 0.4)));
  if (o <= 0.001) return null;
  const ls = lerp(track + 16, track, easeOut(seg(t, a, a + 0.8)));
  const rgb = color === C.amber ? '244,185,90' : color === C.tealLite ? '140,195,203' : '244,241,234';
  return (
    <div
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y,
        width: w,
        textAlign: 'center',
        fontFamily: 'Montserrat',
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.12,
        letterSpacing: ls,
        color,
        opacity: o,
        transform: `translateY(${(1 - easeOut(seg(t, a, a + 0.7))) * 22}px)`,
        textShadow: `0 0 ${size * 0.35}px rgba(${rgb},0.45), 0 4px 18px rgba(0,0,0,0.55)`,
        whiteSpace: 'pre-line',
      }}
    >
      {text}
    </div>
  );
};

export const Tag: React.FC<{t: number; a: number; text: string; x: number; y: number; color?: string; size?: number; align?: 'left' | 'center'}> = ({
  t,
  a,
  text,
  x,
  y,
  color = C.cream,
  size = 34,
  align = 'left',
}) => {
  const o = ease(seg(t, a, a + 0.4));
  if (o <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: align === 'center' ? x - 400 : x,
        width: align === 'center' ? 800 : undefined,
        textAlign: align,
        top: y + (1 - o) * 10,
        fontFamily: 'Montserrat',
        fontWeight: 600,
        fontSize: size,
        color,
        opacity: o,
        letterSpacing: 1,
        whiteSpace: 'pre-line',
        lineHeight: 1.2,
      }}
    >
      {text}
    </div>
  );
};

// ---------------------------------------------------------------- subtitles
const chunkify = (text: string, maxLen = 92) => {
  const words = text.split(/\s+/);
  const chunks: string[][] = [];
  let cur: string[] = [];
  let len = 0;
  words.forEach((w) => {
    if (cur.length && len + w.length + 1 > maxLen) {
      chunks.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(w);
    len += w.length + 1;
    if (/[.?!]$/.test(w) && len > 38) {
      chunks.push(cur);
      cur = [];
      len = 0;
    }
  });
  if (cur.length) chunks.push(cur);
  return chunks;
};

export const Subs: React.FC<{text: string; t: number; a: number; b: number}> = ({text, t, a, b}) => {
  const chunks = chunkify(text);
  const total = chunks.reduce((s, c) => s + c.reduce((q, w) => q + w.length + 1, 0), 0);
  let acc = 0;
  const timed = chunks.map((c) =>
    c.map((w) => {
      const tw = a + (acc / total) * (b - a);
      acc += w.length + 1;
      return {w, tw};
    }),
  );
  let idx = -1;
  timed.forEach((c, i) => {
    if (t >= c[0].tw - 0.05) idx = i;
  });
  if (idx < 0) return null;
  const ch = timed[idx];
  const fade = idx === timed.length - 1 ? 1 - ease(seg(t, b + 0.6, b + 1.0)) : 1;
  const inO = ease(seg(t, ch[0].tw - 0.05, ch[0].tw + 0.2));
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        top: 1395,
        width: 940,
        boxSizing: 'border-box',
        padding: '24px 34px 26px',
        borderRadius: 18,
        background: 'rgba(3,4,8,0.62)',
        fontFamily: 'Montserrat',
        fontWeight: 600,
        fontSize: 46,
        lineHeight: 1.38,
        color: C.cream,
        opacity: fade * inO,
        textAlign: 'center',
      }}
    >
      {ch.map((o, i) => (
        <span key={i} style={{opacity: ease(seg(t, o.tw, o.tw + 0.18))}}>
          {o.w}{' '}
        </span>
      ))}
    </div>
  );
};

// ---------------------------------------------------------------- transitions
const DARK = '#070b14';
const Rmax = (cx: number, cy: number) => Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 40;

export const Wipe: React.FC<{kind: string; p: number; cx?: number; cy?: number}> = ({kind, p, cx = 540, cy = 960}) => {
  if (p <= 0.002) return null;
  const e = ease(p);
  const S = (c: React.ReactNode) => (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {c}
    </svg>
  );
  switch (kind) {
    case 'fade':
      return <div style={{position: 'absolute', inset: 0, background: '#000', opacity: p}} />;
    case 'rect': {
      const w = lerp(300, W + 120, e);
      const h = lerp(190, H + 120, e);
      return S(
        <>
          <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={lerp(16, 0, e)} fill="#dfe9f5" />
          <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={lerp(16, 0, e)} fill="none" stroke={C.amber} strokeWidth={6 * (1 - e)} />
        </>,
      );
    }
    case 'hline': {
      const a = easeOut(seg(p, 0, 0.45));
      const b = ease(seg(p, 0.35, 1));
      const len = W * a;
      const bh = b * 2 * Math.max(cy, H - cy);
      return S(
        <>
          <rect x={W / 2 - len / 2} y={cy - 3} width={len} height={6} fill={C.amber} />
          <rect x={0} y={cy - bh / 2} width={W} height={bh} fill={DARK} />
          {b > 0 && <rect x={0} y={cy - bh / 2 - 3} width={W} height={6} fill={C.amber} />}
          {b > 0 && <rect x={0} y={cy + bh / 2 - 3} width={W} height={6} fill={C.amber} />}
        </>,
      );
    }
    case 'graph': {
      const pts: [number, number][] = [[0, 1500], [180, 1380], [330, 1450], [520, 1210], [700, 1290], [900, 1000], [1080, 860]];
      const a = easeOut(seg(p, 0, 0.5));
      const q = ease(seg(p, 0.5, 1));
      const X = a * W;
      const sh = pts.map(([x, y]) => [x, lerp(y, -120, q)] as [number, number]);
      const vis: [number, number][] = [];
      for (let i = 0; i < sh.length; i++) {
        if (sh[i][0] <= X) vis.push(sh[i]);
        else {
          const pr = sh[i - 1];
          const f = (X - pr[0]) / (sh[i][0] - pr[0]);
          vis.push([X, lerp(pr[1], sh[i][1], f)]);
          break;
        }
      }
      if (vis.length < 2) return null;
      const line = vis.map((v) => v.join(',')).join(' ');
      const last = vis[vis.length - 1];
      const area = `${line} ${last[0]},${H + 20} 0,${H + 20}`;
      return S(
        <>
          <polygon points={area} fill={DARK} opacity={0.96} />
          <polyline points={line} fill="none" stroke={C.amber} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={last[0]} cy={last[1]} r={16} fill={C.amberHot} />
        </>,
      );
    }
    case 'whip': {
      const x = lerp(W + 60, -380, e);
      return S(
        <>
          {Array.from({length: 16}).map((_, i) => (
            <rect key={i} x={x - 60 - rnd(i) * 420} y={rnd(i + 40) * H} width={160 + rnd(i + 3) * 360} height={3} fill={C.cream} opacity={0.22 * Math.sin(Math.PI * p)} />
          ))}
          <rect x={x} y={0} width={W + 440} height={H} fill={DARK} />
          <rect x={x - 8} y={0} width={8} height={H} fill={C.amber} opacity={0.9} />
        </>,
      );
    }
    case 'iris': {
      const R = Rmax(cx, cy);
      const r = lerp(R, 0, e);
      const d = `M0 0H${W}V${H}H0Z M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
      return S(
        <>
          <path d={d} fill={DARK} fillRule="evenodd" />
          {r > 3 && <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.amber} strokeWidth={5} opacity={0.9} />}
        </>,
      );
    }
    case 'dotflood': {
      const r = lerp(0, Rmax(cx, cy), easeIn(p));
      return S(
        <>
          <circle cx={cx} cy={cy} r={r} fill={C.tealDark} />
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.amber} strokeWidth={7} />
        </>,
      );
    }
    case 'bloom': {
      const o = Math.pow(p, 1.25);
      return (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(circle at ${cx}px ${cy}px, rgba(255,246,226,${o}) 0%, rgba(255,214,140,${o * 0.9}) ${lerp(8, 60, e)}%, rgba(255,214,140,0) ${lerp(25, 120, e)}%)`,
            }}
          />
          <div style={{position: 'absolute', inset: 0, background: '#fbf1dc', opacity: seg(p, 0.7, 1)}} />
        </>
      );
    }
    case 'window': {
      const w = lerp(26, W + 260, e);
      return (
        <div
          style={{
            position: 'absolute',
            left: cx - w / 2,
            top: 0,
            width: w,
            height: H,
            opacity: clamp(p * 4),
            background: 'linear-gradient(90deg, rgba(255,226,170,0), #ffe6b4 16%, #fff4dc 50%, #ffe6b4 84%, rgba(255,226,170,0))',
          }}
        />
      );
    }
    case 'diag': {
      const k = H * 0.55;
      const s = lerp(-200, W + k + 260, e);
      const pts = `-300,-20 ${s},-20 ${s - k},${H + 20} -300,${H + 20}`;
      return S(
        <>
          <polygon points={pts} fill="#0e2a33" />
          {[0, 1, 2].map((i) => (
            <line key={i} x1={s + 40 + i * 34} y1={-20} x2={s + 40 + i * 34 - k} y2={H + 20} stroke={C.amber} strokeWidth={5 - i} opacity={0.9 - i * 0.25} />
          ))}
        </>,
      );
    }
    case 'checks': {
      const n = 8;
      const rh = H / n;
      return S(
        <>
          {Array.from({length: n}).map((_, i) => {
            const r = ease(seg(p, i * 0.075, i * 0.075 + 0.4));
            const right = lerp(0, W + 4, r);
            return (
              <g key={i}>
                <rect x={0} y={i * rh} width={right} height={rh + 1} fill={i % 2 ? '#10203a' : '#0b1424'} />
                {r > 0.05 && (
                  <>
                    <rect x={right - 130} y={i * rh + rh / 2 - 34} width={68} height={68} rx={14} fill="none" stroke={C.amber} strokeWidth={6} />
                    <path d={`M${right - 116} ${i * rh + rh / 2} l16 18 l30 -34`} stroke={C.amber} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </>
                )}
              </g>
            );
          })}
        </>,
      );
    }
    case 'rise': {
      const y = lerp(H, 0, e);
      return (
        <>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: y,
              width: W,
              height: H + 300,
              background: `linear-gradient(180deg, ${C.amber} 0%, #5a3a1c 3%, #1a1a24 12%, ${DARK} 40%)`,
            }}
          />
          <Glow x={540} y={y} r={620} opacity={0.35 * Math.sin(Math.PI * p)} />
        </>
      );
    }
    default:
      return null;
  }
};

// ---------------------------------------------------------------- scene shell
export type WipeSpec = {kind: string; cx?: number; cy?: number; len?: number};

export const Shell: React.FC<{
  dur: number;
  cam: CamKey[];
  intro?: WipeSpec;
  outro?: WipeSpec;
  narr: string;
  a?: number;
  b?: number;
  children: (t: number) => React.ReactNode;
}> = ({dur, cam, intro, outro, narr, a = 1.0, b, children}) => {
  const t = useT();
  const c = camAt(cam, t);
  const il = intro?.len ?? 0.8;
  const ol = outro?.len ?? 0.8;
  const pIn = intro ? 1 - seg(t, 0, il) : 0;
  const pOut = outro ? seg(t, dur - ol, dur) : 0;
  return (
    <DurCtx.Provider value={dur}>
      <CamCtx.Provider value={c}>
        <AbsoluteFill style={{background: C.deep, overflow: 'hidden'}}>
          {children(t)}
          <Subs text={narr} t={t} a={a} b={b ?? dur - 1.6} />
          {intro && <Wipe kind={intro.kind} p={pIn} cx={intro.cx} cy={intro.cy} />}
          {outro && <Wipe kind={outro.kind} p={pOut} cx={outro.cx} cy={outro.cy} />}
        </AbsoluteFill>
      </CamCtx.Provider>
    </DurCtx.Provider>
  );
};

// ---------------------------------------------------------------- film
export const Film: React.FC<{lb?: number}> = ({lb = 110}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.5) 100%)'}} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(244,185,90,0.05), rgba(79,138,148,0.06))'}} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url(${staticFile(`noise/n${Math.floor(f / 2) % 4}.png`)})`,
          backgroundSize: '1080px 1920px',
          opacity: 0.07,
        }}
      />
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: lb, background: '#000'}} />
      <div style={{position: 'absolute', left: 0, bottom: 0, width: W, height: lb, background: '#000'}} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- misc props
export const Phone: React.FC<{x: number; y: number; w?: number; children?: React.ReactNode}> = ({x, y, w = 520, children}) => {
  const h = w * 2;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: w * 0.11, background: '#05070d', border: `4px solid #2a3550`, boxShadow: '0 0 120px rgba(140,195,203,0.35)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 14, top: 14, right: 14, bottom: 14, borderRadius: w * 0.085, overflow: 'hidden', background: '#0a1426'}}>{children}</div>
    </div>
  );
};

export const Dots: React.FC<{pts: [number, number][]; color?: string; r?: number; t?: number}> = ({pts, color = C.amber, r = 8}) => (
  <>
    {pts.map((p, i) => (
      <circle key={i} cx={p[0]} cy={p[1]} r={r} fill={color} />
    ))}
  </>
);
