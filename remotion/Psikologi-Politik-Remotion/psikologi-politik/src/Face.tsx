import React, {useId} from 'react';
import {mix} from './lib';

export type Emotion = {
  brow: number; // naik(+)/turun(-) px
  tilt: number; // derajat; + = ujung dalam naik (takut), - = ujung dalam turun (marah)
  mouth: number; // -1 cemberut .. +1 senyum
  open: number; // bukaan mata 0..1.2
  light: string;
  lx: number;
  ly: number;
  lint: number; // intensitas cahaya 0..1
};

export const NEUTRAL: Emotion = {brow: 0, tilt: 0, mouth: 0, open: 0.9, light: '#d9c3ad', lx: 180, ly: 300, lint: 0.2};
export const FEAR: Emotion = {brow: 16, tilt: 11, mouth: -0.25, open: 1.15, light: '#8fe3ff', lx: 120, ly: 700, lint: 0.7};
export const HOPE: Emotion = {brow: 7, tilt: 0, mouth: 0.75, open: 0.95, light: '#ffb060', lx: 300, ly: 90, lint: 0.78};
export const ANGER: Emotion = {brow: -9, tilt: -16, mouth: -0.75, open: 0.6, light: '#ff3d3d', lx: 600, ly: 380, lint: 0.82};

export const blend = (a: Emotion, b: Emotion, k: number): Emotion => ({
  brow: mix(a.brow, b.brow, k),
  tilt: mix(a.tilt, b.tilt, k),
  mouth: mix(a.mouth, b.mouth, k),
  open: mix(a.open, b.open, k),
  light: k < 0.5 ? a.light : b.light,
  lx: mix(a.lx, b.lx, k),
  ly: mix(a.ly, b.ly, k),
  lint: mix(a.lint, b.lint, k),
});

/** Wajah frontal kulit cokelat sedang, pencahayaan low-key berarah. viewBox 600x760, kepala berpusat di (300,360). */
export const Face: React.FC<{e: Emotion; blink: number; tint?: string; tintOp?: number; width?: number}> = ({
  e,
  blink,
  tint,
  tintOp = 0,
  width = 660,
}) => {
  const id = useId().replace(/:/g, '');
  const eyeH = 20 * e.open * (1 - blink * 0.92);
  const mouthY = 560;
  const mc = e.mouth * 26;
  const browY = 268 - e.brow;
  return (
    <svg width={width} height={(width * 760) / 600} viewBox="0 0 600 760" style={{overflow: 'visible'}}>
      <defs>
        <clipPath id={`h${id}`}>
          <ellipse cx={300} cy={360} rx={210} ry={280} />
        </clipPath>
        <radialGradient id={`l${id}`} cx={e.lx} cy={e.ly} r={520} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={e.light} stopOpacity={e.lint} />
          <stop offset="1" stopColor={e.light} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity={0.25} />
          <stop offset="0.5" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.45} />
        </linearGradient>
      </defs>
      {/* leher & bahu */}
      <path d="M215 600 L205 760 L395 760 L385 600 Z" fill="#3a291f" />
      <path d="M30 760 Q60 690 205 672 L395 672 Q540 690 570 760 Z" fill="#0b0d14" />
      {/* telinga */}
      <ellipse cx={92} cy={372} rx={26} ry={50} fill="#7d5539" />
      <ellipse cx={508} cy={372} rx={26} ry={50} fill="#7d5539" />
      {/* kepala */}
      <ellipse cx={300} cy={360} rx={210} ry={280} fill={C_SKIN} />
      <g clipPath={`url(#h${id})`}>
        <rect x={0} y={0} width={600} height={760} fill={`url(#s${id})`} />
        {/* rambut */}
        <path d="M80 330 Q70 120 300 92 Q530 120 520 330 Q500 210 300 186 Q100 210 80 330 Z" fill="#0d0a0a" />
        {/* hidung */}
        <path d="M300 350 L282 470 Q300 488 318 470 Z" fill="rgba(0,0,0,0.18)" />
        {/* mata */}
        {[205, 395].map((cx, i) => (
          <g key={i}>
            <ellipse cx={cx} cy={352} rx={42} ry={Math.max(2, eyeH)} fill="#e9e2d6" />
            <circle cx={cx + (i === 0 ? 4 : -4)} cy={352} r={Math.max(1, Math.min(15, eyeH * 0.8))} fill="#2a1a12" />
            <circle cx={cx + (i === 0 ? 8 : 0)} cy={348} r={3.5} fill="#fff" opacity={0.8} />
          </g>
        ))}
        {/* alis */}
        <g stroke="#150e0b" strokeWidth={13} strokeLinecap="round">
          <line x1={160} y1={browY + e.tilt * -0.6} x2={250} y2={browY - e.tilt * 1.4 + 2} transform={`rotate(0)`} />
          <line x1={440} y1={browY + e.tilt * -0.6} x2={350} y2={browY - e.tilt * 1.4 + 2} />
        </g>
        {/* mulut */}
        <path
          d={`M225 ${mouthY} Q300 ${mouthY + mc} 375 ${mouthY}`}
          stroke="#2a1410"
          strokeWidth={9}
          strokeLinecap="round"
          fill="none"
        />
        {/* cahaya berarah (key light) */}
        <rect x={0} y={0} width={600} height={760} fill={`url(#l${id})`} style={{mixBlendMode: 'screen'}} />
        {/* low-key: gelapkan sisi jauh dari cahaya */}
        <rect x={0} y={0} width={600} height={760} fill="rgba(4,5,9,0.38)" />
        <rect x={0} y={0} width={600} height={760} fill={`url(#l${id})`} style={{mixBlendMode: 'soft-light'}} />
        {tint && <rect x={0} y={0} width={600} height={760} fill={tint} opacity={tintOp} style={{mixBlendMode: 'soft-light'}} />}
      </g>
    </svg>
  );
};

const C_SKIN = '#9b6a48';
