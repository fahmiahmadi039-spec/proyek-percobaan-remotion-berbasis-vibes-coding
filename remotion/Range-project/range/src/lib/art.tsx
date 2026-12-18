import React, {useId} from 'react';
import {H, W, hash, lerp, mix, rgba, useQ, useT} from './core';
import {Bust} from './people';
import {Bokeh} from './fx';

const uid = (s: string) => 'a' + s.replace(/[^a-zA-Z0-9]/g, '');
const SVG: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}>
    {children}
  </svg>
);

/** Gradien vertikal / diagonal yang melebihi frame (aman untuk paralaks). */
export const Backdrop: React.FC<{stops: [number, string][]; angle?: number; pad?: number}> = ({stops, angle = 180, pad = 500}) => (
  <div
    style={{
      position: 'absolute',
      left: -pad,
      top: -pad,
      width: W + pad * 2,
      height: H + pad * 2,
      background: `linear-gradient(${angle}deg, ${stops.map(([p, c]) => `${c} ${p}%`).join(',')})`,
    }}
  />
);

export const Glow: React.FC<{x: number; y: number; r: number; color: string; opacity?: number; blend?: React.CSSProperties['mixBlendMode']; ry?: number}> = ({x, y, r, color, opacity = 1, blend = 'screen', ry}) => (
  <div
    style={{
      position: 'absolute',
      left: x - r,
      top: y - (ry ?? r),
      width: r * 2,
      height: (ry ?? r) * 2,
      background: `radial-gradient(closest-side, ${color}, transparent)`,
      opacity,
      mixBlendMode: blend,
      pointerEvents: 'none',
    }}
  />
);

/** Deretan gedung. */
export const Skyline: React.FC<{x0?: number; x1?: number; base: number; minH: number; maxH: number; color: string; seed?: number; lit?: string; litP?: number; minW?: number; maxW?: number}> = ({
  x0 = -300,
  x1 = W + 300,
  base,
  minH,
  maxH,
  color,
  seed = 1,
  lit,
  litP = 0.3,
  minW = 70,
  maxW = 190,
}) => {
  const q = useQ();
  const items: React.ReactNode[] = [];
  let x = x0;
  let i = 0;
  while (x < x1) {
    const w = minW + hash(i * 3.3 + seed) * (maxW - minW);
    const h = minH + hash(i * 5.9 + seed * 2) * (maxH - minH);
    items.push(<rect key={'b' + i} x={x} y={base - h} width={w + 1} height={h + 900} fill={color} />);
    if (hash(i * 1.9 + seed) > 0.8) items.push(<rect key={'a' + i} x={x + w * 0.45} y={base - h - 60} width={4} height={60} fill={color} />);
    if (lit && q > 0) {
      const cols = Math.max(1, Math.floor((w - 16) / 24));
      const rows = Math.min(14, Math.floor((h - 30) / 40));
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const hv = hash(i * 31 + r * 7 + c * 3 + seed);
          if (hv < litP) items.push(<rect key={`w${i}_${r}_${c}`} x={x + 10 + c * 24} y={base - h + 20 + r * 40} width={11} height={16} fill={lit} opacity={0.35 + hv * 2} />);
        }
    }
    x += w + hash(i * 2.2) * 6;
    i++;
  }
  return <SVG>{items}</SVG>;
};

export const Tree: React.FC<{x: number; y: number; s?: number; color?: string; leaf?: string; rim?: string; seed?: number; sway?: number}> = ({x, y, s = 1, color = '#0a0d0a', leaf, rim, seed = 1, sway = 1}) => {
  const t = useT();
  const sw = Math.sin(t * 0.7 + seed) * 4 * sway;
  const blobs = Array.from({length: 11}).map((_, i) => ({
    cx: (hash(i * 3 + seed) - 0.5) * 340 * s + sw * (0.3 + hash(i) * 0.7),
    cy: -420 * s - hash(i * 5 + seed) * 220 * s,
    r: (90 + hash(i * 7 + seed) * 70) * s,
  }));
  const fill = leaf ?? color;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-16 * s} 0 C${-14 * s} ${-200 * s} ${-8 * s} ${-300 * s} ${-4 * s} ${-460 * s} L${10 * s} ${-460 * s} C${8 * s} ${-300 * s} ${16 * s} ${-200 * s} ${22 * s} 0 Z`} fill={color} />
      {rim && blobs.map((b, i) => <circle key={'r' + i} cx={b.cx + 6} cy={b.cy - 4} r={b.r} fill={rim} opacity={0.35} />)}
      {blobs.map((b, i) => (
        <circle key={i} cx={b.cx} cy={b.cy} r={b.r} fill={fill} />
      ))}
    </g>
  );
};
export const TreeLayer: React.FC<{trees: {x: number; y: number; s?: number; seed?: number}[]; color?: string; leaf?: string; rim?: string}> = ({trees, color, leaf, rim}) => (
  <SVG>{trees.map((tr, i) => <Tree key={i} {...tr} color={color} leaf={leaf} rim={rim} />)}</SVG>
);

/** Tanaman tropis (daun pisang / palem) sebagai siluet depan. */
export const Fronds: React.FC<{x: number; y: number; s?: number; color?: string; n?: number; spread?: number; seed?: number; rot?: number}> = ({x, y, s = 1, color = '#0b120c', n = 7, spread = 150, seed = 1, rot = 0}) => {
  const t = useT();
  return (
    <SVG>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {Array.from({length: n}).map((_, i) => {
          const a = rot + (i / (n - 1) - 0.5) * spread - 90 + Math.sin(t * 0.8 + i + seed) * 1.6;
          const L = 340 + hash(i * 3 + seed) * 160;
          return (
            <g key={i} transform={`rotate(${a})`}>
              <path d={`M0 0 C${L * 0.25} ${-26} ${L * 0.7} ${-40} ${L} ${6} C${L * 0.72} ${26} ${L * 0.3} ${26} 0 0 Z`} fill={color} />
              <path d={`M0 0 L${L * 0.96} 4`} stroke="#fff" strokeOpacity={0.06} strokeWidth={2} />
            </g>
          );
        })}
      </g>
    </SVG>
  );
};

/** Lampu dengan halo hangat. */
export const LampGlow: React.FC<{x: number; y: number; r?: number; color?: string; flicker?: number; core?: string}> = ({x, y, r = 260, color = '#ffb35e', flicker = 0.04, core = '#fff1d2'}) => {
  const t = useT();
  const f = 1 + Math.sin(t * 13 + x) * flicker * 0.4 + Math.sin(t * 5.1 + y) * flicker;
  return (
    <>
      <Glow x={x} y={y} r={r * 1.6 * f} color={rgba(color, 0.35)} />
      <Glow x={x} y={y} r={r * 0.65 * f} color={rgba(color, 0.7)} />
      <Glow x={x} y={y} r={r * 0.16} color={core} opacity={0.95} />
    </>
  );
};

/** Lampu gantung (pendant). */
export const Pendant: React.FC<{x: number; y: number; len?: number; color?: string; r?: number; shade?: string}> = ({x, y, len = 300, color = '#ffb35e', r = 220, shade = '#241a14'}) => (
  <>
    <SVG>
      <line x1={x} y1={y - len} x2={x} y2={y} stroke="#0d0a08" strokeWidth={3} />
      <path d={`M${x - 52} ${y + 30} Q${x - 46} ${y - 18} ${x} ${y - 24} Q${x + 46} ${y - 18} ${x + 52} ${y + 30} Z`} fill={shade} />
      <ellipse cx={x} cy={y + 30} rx={52} ry={8} fill="#fff1d2" opacity={0.95} />
    </SVG>
    <LampGlow x={x} y={y + 40} r={r} color={color} />
  </>
);

/** Garis lampu hias (string lights). */
export const StringLights: React.FC<{x0: number; x1: number; y: number; sag?: number; n?: number; color?: string; seed?: number}> = ({x0, x1, y, sag = 60, n = 12, color = '#ffd27f', seed = 1}) => {
  const t = useT();
  const pts = Array.from({length: n}).map((_, i) => {
    const u = i / (n - 1);
    return {x: lerp(x0, x1, u), y: y + Math.sin(u * Math.PI) * sag, u};
  });
  return (
    <>
      <SVG>
        <path d={`M${x0} ${y} Q${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}`} fill="none" stroke="#0b0907" strokeWidth={3} />
      </SVG>
      {pts.map((p, i) => (
        <Glow key={i} x={p.x} y={p.y + 12} r={46 + Math.sin(t * 2 + i * 1.7 + seed) * 4} color={rgba(color, 0.75)} />
      ))}
    </>
  );
};

/** Tirai cahaya jendela (blind gobo) yang jatuh ke dinding/wajah. */
export const Blinds: React.FC<{x: number; y: number; w: number; h: number; rot?: number; skew?: number; color?: string; opacity?: number; pitch?: number; thick?: number}> = ({x, y, w, h, rot = 0, skew = -14, color = '#bcd6ee', opacity = 0.5, pitch = 70, thick = 34}) => {
  const t = useT();
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `rotate(${rot}deg) skewX(${skew}deg)`,
        background: `repeating-linear-gradient(180deg, ${color} 0 ${thick}px, transparent ${thick}px ${pitch}px)`,
        opacity: opacity * (0.9 + 0.1 * Math.sin(t * 0.6)),
        mixBlendMode: 'screen',
        WebkitMaskImage: 'radial-gradient(closest-side, #000 40%, transparent)',
        maskImage: 'radial-gradient(closest-side, #000 40%, transparent)',
        filter: 'blur(2px)',
      }}
    />
  );
};

/** Bangku taman (siluet). */
export const Bench: React.FC<{x: number; y: number; s?: number; color?: string; rim?: string}> = ({x, y, s = 1, color = '#0b0d0c', rim}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {rim && <g transform="translate(4 -2)" opacity={0.6}><rect x={-170} y={-120} width={340} height={14} rx={4} fill={rim} /><rect x={-170} y={-60} width={340} height={16} rx={4} fill={rim} /></g>}
    <rect x={-170} y={-124} width={340} height={14} rx={4} fill={color} />
    <rect x={-170} y={-98} width={340} height={14} rx={4} fill={color} />
    <rect x={-170} y={-64} width={340} height={18} rx={4} fill={color} />
    <rect x={-160} y={-130} width={14} height={140} fill={color} />
    <rect x={146} y={-130} width={14} height={140} fill={color} />
    <rect x={-150} y={-46} width={12} height={52} fill={color} />
    <rect x={138} y={-46} width={12} height={52} fill={color} />
  </g>
);

/** Matahari + halo */
export const Sun: React.FC<{x: number; y: number; r?: number; color?: string; halo?: string}> = ({x, y, r = 90, color = '#fff2cf', halo = '#ffae55'}) => (
  <>
    <Glow x={x} y={y} r={r * 9} color={rgba(halo, 0.35)} />
    <Glow x={x} y={y} r={r * 4} color={rgba(halo, 0.6)} />
    <Glow x={x} y={y} r={r * 1.5} color={rgba(color, 0.95)} />
    <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: color, boxShadow: `0 0 ${r}px ${halo}`}} />
  </>
);

/** Foto lama: berbagai isi mini (300×220 dasar). */
export type PhotoKind = 'family' | 'couple' | 'place' | 'young' | 'blank';
export const PhotoArt: React.FC<{kind: PhotoKind; w: number; h: number; warm?: number}> = ({kind, w, h, warm = 1}) => {
  const k = w / 300;
  const sky = kind === 'place' ? ['#f3c892', '#e2a46a'] : ['#e8b878', '#8a5a34'];
  return (
    <div style={{position: 'relative', width: w, height: h, overflow: 'hidden', background: `linear-gradient(180deg, ${sky[0]}, ${sky[1]})`}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 300, height: 220 * (h / (220 * k)) / 1, transformOrigin: '0 0', transform: `scale(${k})`}}>
        {kind === 'family' && (
          <>
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#b88454,#5a3a24)'}} />
            <Bust kind="peci" x={18} y={58} w={78} tone="#b58059" cloth="#e5dcc8" light="#ffd9a0" dim={0.1} />
            <Bust kind="hijab" x={110} y={50} w={80} tone="#b98660" light="#ffd9a0" dim={0.1} />
            <Bust kind="kid" x={196} y={92} w={58} tone="#bb8a63" cloth="#e5dcc8" light="#ffd9a0" dim={0.1} />
            <Bust kind="short" x={246} y={100} w={50} tone="#b58059" cloth="#4a5a63" light="#ffd9a0" dim={0.1} />
          </>
        )}
        {kind === 'young' && (
          <>
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#c99562,#6d4529)'}} />
            <Bust kind="peci" x={100} y={56} w={100} tone="#bb8b63" cloth="#ebe3d0" light="#ffd9a0" dim={0.05} />
            <Bust kind="hijab" x={14} y={84} w={74} tone="#b98660" light="#ffd9a0" dim={0.12} />
            <Bust kind="peci" x={214} y={80} w={78} tone="#b58059" cloth="#ebe3d0" light="#ffd9a0" dim={0.12} />
          </>
        )}
        {kind === 'couple' && (
          <>
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#f0c487,#b07a48)'}} />
            <Glow x={60} y={50} r={44} color="rgba(255,240,200,.8)" />
            <Glow x={250} y={40} r={36} color="rgba(255,225,170,.7)" />
            <Bust kind="short" x={46} y={56} w={112} tone="#b4845c" cloth="#26343e" light="#ffe0aa" dim={0.04} ld={-0.5} />
            <Bust kind="long" x={148} y={60} w={108} tone="#d6a781" cloth="#cdbd9f" light="#ffe0aa" dim={0.04} ld={0.5} />
          </>
        )}
        {kind === 'place' && <div style={{position: 'absolute', inset: 0}} />}
      </div>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at center, transparent 45%, rgba(40,20,5,.45))`, mixBlendMode: 'multiply'}} />
      <div style={{position: 'absolute', inset: 0, background: '#e6a050', opacity: 0.14 * warm, mixBlendMode: 'soft-light'}} />
    </div>
  );
};

/** Bingkai foto (polaroid / bingkai kayu) berisi PhotoArt atau children. */
export const PhotoFrame: React.FC<{x: number; y: number; w: number; h: number; rot?: number; kind?: PhotoKind; frame?: 'polaroid' | 'wood' | 'thin'; shadow?: boolean; children?: React.ReactNode; crease?: boolean; opacity?: number}> = ({x, y, w, h, rot = 0, kind = 'blank', frame = 'polaroid', shadow = true, children, crease = false, opacity = 1}) => {
  const pad = frame === 'polaroid' ? Math.round(w * 0.055) : frame === 'wood' ? Math.round(w * 0.07) : Math.round(w * 0.02);
  const pb = frame === 'polaroid' ? Math.round(w * 0.2) : pad;
  const bg = frame === 'polaroid' ? '#ece4d2' : frame === 'wood' ? '#4a2f1d' : '#d8cdb8';
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w + pad * 2, height: h + pad + pb, transform: `rotate(${rot}deg)`, background: bg, boxShadow: shadow ? '0 22px 50px rgba(0,0,0,.55), 0 2px 6px rgba(0,0,0,.5)' : undefined, opacity}}>
      <div style={{position: 'absolute', left: pad, top: pad, width: w, height: h, overflow: 'hidden'}}>
        {children ?? <PhotoArt kind={kind} w={w} h={h} />}
      </div>
      {frame === 'wood' && <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 0 3px rgba(0,0,0,.35), inset 0 0 20px rgba(0,0,0,.5)'}} />}
      {crease && <div style={{position: 'absolute', left: 0, right: 0, top: '48%', height: 3, background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent)', transform: 'rotate(-3deg)'}} />}
    </div>
  );
};

/** Taman kecil dengan kafe & lampu — dipakai untuk match cut foto lama → lokasi sekarang. Koordinat 900×900. */
export const LocationArt: React.FC<{tod: number; showLamp?: boolean}> = ({tod, showLamp = true}) => {
  const t = useT();
  const sky0 = mix('#f6cf99', '#24344a', tod);
  const sky1 = mix('#e9a66b', '#c98a63', tod);
  const ground = mix('#7b6a3e', '#2e3a30', tod);
  const wall = mix('#e2bf8a', '#6f6a66', tod);
  const awn = mix('#c9533a', '#6c3a38', tod);
  const tree = mix('#5d6a32', '#142018', tod);
  const f = 1 + Math.sin(t * 9) * 0.03;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 900, height: 900, overflow: 'hidden', background: `linear-gradient(180deg, ${sky0}, ${sky1} 62%)`}}>
      <svg width={900} height={900} viewBox="0 0 900 900" style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={0} y={560} width={900} height={340} fill={ground} />
        <path d="M320 900 L420 560 L540 560 L680 900 Z" fill={mix('#c9b48a', '#5c5a52', tod)} opacity={0.85} />
        {/* gedung jauh */}
        <rect x={0} y={420} width={150} height={150} fill={mix('#a98a68', '#3d4552', tod)} />
        <rect x={160} y={380} width={110} height={190} fill={mix('#9d7e5e', '#36404d', tod)} />
        <rect x={680} y={400} width={140} height={170} fill={mix('#a58666', '#3a4351', tod)} />
        {/* kafe kecil */}
        <rect x={470} y={410} width={330} height={190} fill={wall} />
        <path d="M455 420 L815 420 L840 478 L430 478 Z" fill={awn} />
        {Array.from({length: 7}).map((_, i) => (
          <rect key={i} x={452 + i * 53} y={420} width={26} height={58} fill="#f3e6cc" opacity={0.55} transform={`skewX(${-4})`} />
        ))}
        <rect x={500} y={500} width={110} height={100} fill={mix('#ffd689', '#ffb25a', tod)} opacity={0.6 + tod * 0.4} />
        <rect x={650} y={500} width={110} height={100} fill={mix('#ffd689', '#ffb25a', tod)} opacity={0.6 + tod * 0.4} />
        <rect x={500} y={500} width={4} height={100} fill="#3a2a1d" />
        <rect x={756} y={500} width={4} height={100} fill="#3a2a1d" />
        {/* pohon */}
        <g transform="translate(150 600)">
          <rect x={-14} y={-210} width={28} height={210} fill="#2b2118" />
          {[[-70, -250, 90], [50, -280, 100], [-10, -340, 90], [90, -220, 70], [-100, -200, 70]].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill={tree} />
          ))}
        </g>
        {/* bangku */}
        <g transform="translate(300 640)">
          <rect x={-70} y={-48} width={140} height={8} fill="#2a1f17" />
          <rect x={-70} y={-24} width={140} height={10} fill="#2a1f17" />
          <rect x={-66} y={-48} width={6} height={58} fill="#2a1f17" />
          <rect x={60} y={-48} width={6} height={58} fill="#2a1f17" />
        </g>
        {/* tiang lampu */}
        <rect x={405} y={330} width={9} height={330} fill="#1f1b18" />
        <path d="M409 336 q-26 -26 -52 0" stroke="#1f1b18" strokeWidth={8} fill="none" />
      </svg>
      {showLamp && <div style={{position: 'absolute', left: 357 - 140, top: 346 - 140, width: 280, height: 280, background: `radial-gradient(closest-side, rgba(255,214,140,${(0.35 + tod * 0.55) * f}), transparent)`}} />}
    </div>
  );
};

/** Pot tanaman / daun interior. */
export const Plant: React.FC<{x: number; y: number; s?: number; color?: string; pot?: string}> = ({x, y, s = 1, color = '#16231a', pot = '#3a2a22'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-40, -20, 0, 22, 44].map((a, i) => (
      <path key={i} d={`M0 0 C${a * 1.4} -${120 + i * 14} ${a * 2.2} -${180 + (i % 2) * 40} ${a * 3} -${230 - Math.abs(a) * 1.4}`} stroke={color} strokeWidth={26 - Math.abs(a) * 0.2} fill="none" strokeLinecap="round" />
    ))}
    <path d="M-52 0 L52 0 L40 90 L-40 90 Z" fill={pot} />
  </g>
);

export const Vignette: React.FC<{amt?: number}> = ({amt = 0.5}) => <div style={{position: 'absolute', inset: -2, background: `radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,${amt}))`, pointerEvents: 'none'}} />;

export {SVG, Bokeh};
export const _id = uid;
