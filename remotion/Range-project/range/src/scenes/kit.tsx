import React from 'react';
import {H, W, clamp, hash, lerp, ramp, rgba, useT, vnoise} from '../lib/core';

export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}>
    {children}
  </svg>
);

/** Garis yang tergambar bertahap (p 0..1). */
export const Draw: React.FC<{d: string; p: number; color: string; w?: number; glow?: string; op?: number; dash?: string}> = ({d, p, color, w = 6, glow, op = 1, dash}) => {
  if (p <= 0.001) return null;
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={dash ?? `${clamp(p)} 1.01`}
      opacity={op}
      style={glow ? {filter: `drop-shadow(0 0 ${w * 2}px ${glow})`} : undefined}
    />
  );
};

/** Jaringan simpul & garis: lambang pengetahuan yang saling terhubung. */
export const Net: React.FC<{
  n?: number;
  area: [number, number, number, number];
  seed?: number;
  color?: string;
  color2?: string;
  link?: number;
  p?: number; // kemunculan 0..1
  nodeR?: number;
  pulses?: boolean;
  drift?: number;
  opacity?: number;
}> = ({n = 36, area, seed = 1, color = '#f4c877', color2 = '#8fd0e8', link = 230, p = 1, nodeR = 6, pulses = true, drift = 10, opacity = 1}) => {
  const t = useT();
  const pts = Array.from({length: n}, (_, i) => {
    const bx = lerp(area[0], area[2], hash(i * 3.7 + seed));
    const by = lerp(area[1], area[3], hash(i * 5.3 + seed * 2));
    return {
      x: bx + Math.sin(t * (0.3 + hash(i + seed) * 0.5) + i) * drift,
      y: by + Math.cos(t * (0.25 + hash(i * 2 + seed) * 0.5) + i * 1.7) * drift,
      v: clamp(p * 1.35 - hash(i * 1.9 + seed) * 0.35, 0, 1),
      c: hash(i * 8.1 + seed) > 0.5 ? color : color2,
    };
  });
  const edges: [number, number][] = [];
  for (let i = 0; i < n && edges.length < 90; i++)
    for (let j = i + 1; j < n && edges.length < 90; j++) {
      const dx = pts[i].x - pts[j].x;
      const dy = pts[i].y - pts[j].y;
      if (dx * dx + dy * dy < link * link) edges.push([i, j]);
    }
  return (
    <Svg style={{opacity, mixBlendMode: 'screen'}}>
      {edges.map(([i, j], k) => {
        const a = pts[i];
        const b = pts[j];
        const v = Math.min(a.v, b.v);
        if (v <= 0) return null;
        const px = ((t * 0.28 + hash(k * 1.3 + seed)) % 1);
        return (
          <g key={k} opacity={v}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={rgba(color, 0.35)} strokeWidth={1.8} />
            {pulses && k % 3 === 0 && <circle cx={lerp(a.x, b.x, px)} cy={lerp(a.y, b.y, px)} r={3.6} fill="#fff6e0" opacity={0.85} />}
          </g>
        );
      })}
      {pts.map((a, i) =>
        a.v > 0 ? (
          <g key={i} opacity={a.v}>
            <circle cx={a.x} cy={a.y} r={nodeR * 3.2} fill={rgba(a.c, 0.12)} />
            <circle cx={a.x} cy={a.y} r={nodeR * (0.7 + 0.5 * hash(i + seed))} fill={a.c} opacity={0.5 + 0.5 * Math.sin(t * 1.3 + i) ** 2} />
          </g>
        ) : null,
      )}
    </Svg>
  );
};

/** Lorong berperspektif (titik hilang di vp). */
export const Hall: React.FC<{vy?: number; doors?: number; shift?: number; tone?: string}> = ({vy = 780, doors = 8, shift = 0, tone = 'cool'}) => {
  const t = useT();
  const cx = 540;
  const yTop = (d: number) => vy - vy * d;
  const yBot = (d: number) => vy + 800 * d;
  const lerpY = (d: number, f: number) => lerp(yTop(d), yBot(d), f);
  const cols = tone === 'cool' ? ['#6fa8c8', '#9cc4d8', '#c99a5a', '#7aa0b0'] : ['#f0b45a', '#e08a2e', '#ffd58a', '#c9704a'];
  const items: React.ReactNode[] = [];
  for (let k = 0; k < doors; k++) {
    const d1 = 1 / (1 + (k + shift) * 0.55);
    const d2 = d1 * 0.8;
    for (const side of [-1, 1]) {
      const x1 = cx + side * 540 * d1;
      const x2 = cx + side * 540 * d2;
      const c = cols[(k * 2 + (side > 0 ? 1 : 0)) % cols.length];
      const fl = 0.8 + 0.2 * Math.sin(t * 2 + k * 1.7 + side);
      items.push(
        <g key={`${k}${side}`} opacity={clamp(d1 * 2.2)}>
          <polygon points={`${x1},${lerpY(d1, 0.18)} ${x2},${lerpY(d2, 0.18)} ${x2},${lerpY(d2, 0.97)} ${x1},${lerpY(d1, 0.97)}`} fill={rgba(c, 0.16 * fl)} stroke={rgba(c, 0.85)} strokeWidth={Math.max(1.5, 7 * d1)} />
          <polygon points={`${x1},${lerpY(d1, 0.97)} ${x2},${lerpY(d2, 0.97)} ${cx + side * 80 * d2},${yBot(d2) + 40 * d2} ${cx + side * 80 * d1},${yBot(d1) + 40 * d1}`} fill={rgba(c, 0.07 * fl)} />
        </g>,
      );
    }
  }
  return (
    <Svg>
      <polygon points={`-200,-200 1280,-200 ${cx},${vy}`} fill="#0b1118" />
      <polygon points={`-200,${yBot(1) + 80} 1280,${yBot(1) + 80} ${cx},${vy}`} fill="#121a22" />
      <polygon points={`-200,-200 ${cx},${vy} -200,${yBot(1) + 80}`} fill="#0d141c" />
      <polygon points={`1280,-200 ${cx},${vy} 1280,${yBot(1) + 80}`} fill="#0d141c" />
      {items}
      {[0.1, 0.25, 0.4, 0.55, 0.7, 0.85].map((f, i) => (
        <line key={i} x1={cx + (f - 0.5) * 80} y1={vy + 8} x2={cx + (f - 0.5) * 1800} y2={yBot(1) + 80} stroke="rgba(150,190,215,.07)" strokeWidth={2} />
      ))}
    </Svg>
  );
};

/** Papan catur berperspektif 3D. pieces: [kolom, baris, jenis] */
export const Board: React.FC<{cx?: number; cy?: number; size?: number; tilt?: number; chaos?: number; pieces?: [number, number, number][]; hl?: [number, number][]; c1?: string; c2?: string; glow?: string}> = ({
  cx = 540,
  cy = 820,
  size = 920,
  tilt = 62,
  chaos = 0,
  pieces = [],
  hl = [],
  c1 = '#c9d4de',
  c2 = '#27384a',
  glow = '#7fd0ff',
}) => {
  const t = useT();
  const s = size / 8;
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const i = r * 8 + c;
      const nx = chaos * (vnoise(t * 0.7 + i * 0.9, 1) * s * 0.6);
      const ny = chaos * (vnoise(t * 0.6 + i * 1.3, 2) * s * 0.6);
      const rot = chaos * vnoise(t * 0.5 + i * 0.7, 3) * 38;
      const sc = 1 - chaos * 0.35 * (0.5 + 0.5 * vnoise(t * 0.4 + i, 4));
      const flip = chaos > 0.2 && hash(Math.floor(t * 1.6 + i * 0.37) * 3.1 + i) > 0.82;
      const dark = (r + c) % 2 === 1 ? !flip : flip;
      const isHl = hl.some(([hc, hr]) => hc === c && hr === r);
      cells.push(
        <div
          key={i}
          style={{
            position: 'absolute',
            left: c * s + nx,
            top: r * s + ny,
            width: s,
            height: s,
            background: isHl ? glow : dark ? c2 : c1,
            opacity: isHl ? 0.55 + 0.25 * Math.sin(t * 5) : chaos > 0.4 ? 0.85 : 1,
            transform: `rotate(${rot}deg) scale(${sc})`,
            boxShadow: isHl ? `0 0 40px ${glow}` : undefined,
          }}
        />,
      );
    }
  return (
    <div style={{position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, perspective: 1500, perspectiveOrigin: '50% 10%'}}>
      <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateX(${tilt}deg)`}}>
        <div style={{position: 'absolute', inset: -26, background: '#0a0f15', boxShadow: `0 0 120px ${rgba(glow, 0.25)}`}} />
        {cells}
        {pieces.map(([c, r, k], i) => (
          <div key={i} style={{position: 'absolute', left: c * s + s / 2 - s * 0.4, top: r * s + s / 2 - s * 1.6, width: s * 0.8, height: s * 1.6, transformOrigin: '50% 100%', transform: `rotateX(-${tilt}deg)`}}>
            <Piece k={k} dark={(k & 8) !== 0} />
          </div>
        ))}
      </div>
    </div>
  );
};

const Piece: React.FC<{k: number; dark: boolean}> = ({k, dark}) => {
  const kind = k & 7;
  const f = dark ? '#0b1119' : '#eef3f7';
  const e = dark ? '#7fd0ff' : '#58708a';
  const paths: Record<number, string> = {
    1: 'M50 14 a14 14 0 1 1 0.1 0 Z M36 44 Q50 36 64 44 L70 96 L30 96 Z M24 96 H76 V108 H24 Z',
    2: 'M34 20 L44 8 L52 20 L70 34 Q66 60 74 96 L30 96 Q36 66 28 46 Z M24 96 H76 V108 H24 Z',
    3: 'M50 8 a9 9 0 1 1 0.1 0 Z M50 26 Q74 50 64 74 L70 96 L30 96 L36 74 Q26 50 50 26 Z M24 96 H76 V108 H24 Z',
    4: 'M26 12 H38 V20 H46 V12 H54 V20 H62 V12 H74 V34 L66 42 L70 96 L30 96 L34 42 L26 34 Z M22 96 H78 V108 H22 Z',
    5: 'M50 6 L54 14 H62 V20 H54 V28 Q76 40 66 70 L74 96 L26 96 L34 70 Q24 40 46 28 V20 H38 V14 H46 Z M22 96 H78 V108 H22 Z',
    6: 'M50 4 V16 M44 10 H56 M50 16 Q80 32 66 66 L76 96 L24 96 L34 66 Q20 32 50 16 Z M20 96 H80 V108 H20 Z',
  };
  return (
    <svg viewBox="0 0 100 120" width="100%" height="100%" style={{overflow: 'visible', filter: `drop-shadow(0 6px 10px rgba(0,0,0,.6))`}}>
      <path d={paths[kind] ?? paths[1]} fill={f} stroke={e} strokeWidth={3} />
    </svg>
  );
};

export const Label: React.FC<{text: string; x: number; y: number; size?: number; color?: string; a?: number; track?: number; align?: 'left' | 'center'; weight?: number; w?: number}> = ({text, x, y, size = 34, color = '#f4f1ea', a = 1, track = 8, align = 'center', weight = 800, w = 540}) => (
  <div style={{position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontFamily: 'Montserrat, sans-serif', fontWeight: weight, fontSize: size, letterSpacing: track, color, opacity: a, textShadow: '0 2px 14px rgba(0,0,0,.8)', whiteSpace: 'pre-line'}}>{text}</div>
);

export const sea = (n: number, a: number, b: number) => lerp(a, b, hash(n * 7.13));
export const _k = {ramp};
