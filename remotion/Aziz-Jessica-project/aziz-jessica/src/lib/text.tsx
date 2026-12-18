import React from 'react';
import {clamp, hash, ramp, useT} from './core';

export type Cue = {t0: number; t1: number; text: string; who?: string};

/** Pecah teks naratif menjadi potongan subtitle (≤ max karakter) di tanda baca / spasi terdekat tengah. */
export const chunkify = (lines: string[], max = 66): string[] => {
  const split = (s: string): string[] => {
    if (s.length <= max) return [s];
    const mid = s.length / 2;
    let best = -1;
    let bestScore = 1e9;
    for (let i = 8; i < s.length - 8; i++) {
      const c = s[i];
      if (c === ',' || c === ';' || c === ':') {
        const sc = Math.abs(i + 1 - mid) - 12;
        if (sc < bestScore) {
          bestScore = sc;
          best = i + 1;
        }
      } else if (c === ' ') {
        const sc = Math.abs(i - mid);
        if (sc < bestScore) {
          bestScore = sc;
          best = i;
        }
      }
    }
    if (best < 0) return [s];
    return [...split(s.slice(0, best).trim()), ...split(s.slice(best).trim())];
  };
  const out: string[] = [];
  for (const line of lines) {
    const sents = line.match(/[^.!?]+[.!?]+["”]?|[^.!?]+$/g) || [line];
    for (const s of sents) {
      const st = s.trim();
      if (st) out.push(...split(st));
    }
  }
  return out;
};

/** Sebar potongan teks proporsional pada jendela [t0,t1]. */
export const fit = (chunks: string[], t0: number, t1: number, who?: string, gap = 0.1): Cue[] => {
  const w = chunks.map((c) => c.length + 8);
  const sum = w.reduce((a, b) => a + b, 0);
  const avail = t1 - t0 - gap * (chunks.length - 1);
  let t = t0;
  return chunks.map((c, i) => {
    const d = (avail * w[i]) / sum;
    const cue = {t0: t, t1: t + d, text: c, who};
    t += d + gap;
    return cue;
  });
};

export const cps = (chunks: string[], t0: number, t1: number) => chunks.join(' ').length / (t1 - t0);

export const Subs: React.FC<{cues: Cue[]}> = ({cues}) => {
  const t = useT();
  const cue = cues.find((c) => t >= c.t0 - 0.05 && t < c.t1 + 0.2);
  if (!cue) return null;
  const words = cue.text.split(' ');
  const dur = Math.max(0.3, (cue.t1 - cue.t0) * 0.78);
  const o = ramp(t, cue.t0 - 0.05, cue.t0 + 0.15) * (1 - ramp(t, cue.t1, cue.t1 + 0.2));
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1390, height: 270, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o}}>
      <div
        style={{
          background: 'rgba(3,4,8,0.62)',
          borderRadius: 18,
          padding: '22px 34px',
          textAlign: 'center',
          fontFamily: 'Montserrat, Inter, system-ui, sans-serif',
          fontWeight: 600,
          fontSize: 46,
          lineHeight: 1.38,
          color: '#f4f1ea',
          maxWidth: 960,
          boxShadow: '0 8px 40px rgba(0,0,0,.35)',
        }}
      >
        {cue.who && <div style={{fontSize: 24, letterSpacing: 8, fontWeight: 800, color: '#f0b45a', marginBottom: 4}}>{cue.who}</div>}
        {words.map((w, i) => {
          const s = cue.t0 + (i / words.length) * dur;
          const p = ramp(t, s, s + 0.2);
          return (
            <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 10}px)`, marginRight: '0.28em'}}>
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** Judul kata kunci: huruf muncul satu per satu dengan blur-in dan glow. */
export const KeyText: React.FC<{
  lines: string[];
  t0: number;
  t1: number;
  y: number;
  size?: number;
  color?: string;
  glow?: string;
  track?: number;
  glitch?: number;
}> = ({lines, t0, t1, y, size = 104, color = '#f4f1ea', glow = 'rgba(244,200,119,.65)', track = 12, glitch = 0}) => {
  const t = useT();
  const f = Math.round(t * 30);
  const out = 1 - ramp(t, t1 - 0.6, t1);
  if (t < t0 || t > t1) return null;
  const render = (col: string, dx: number, dy: number, op: number, sh: boolean) => (
    <div style={{position: 'absolute', left: 0, right: 0, top: y + dy, transform: `translateX(${dx}px)`, textAlign: 'center', opacity: op * out, mixBlendMode: sh ? 'screen' : undefined}}>
      {lines.map((ln, li) => (
        <div key={li} style={{fontFamily: 'Montserrat, Inter, sans-serif', fontWeight: 800, fontSize: size, lineHeight: 1.12, color: col, letterSpacing: track, textShadow: sh ? undefined : `0 0 26px ${glow}, 0 0 80px ${glow}`}}>
          {ln.split('').map((ch, i) => {
            const d = li * 0.35 + i * 0.05;
            const p = ramp(t, t0 + d, t0 + d + 0.55);
            return (
              <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: p, filter: `blur(${(1 - p) * 14}px)`, transform: `translateY(${(1 - p) * 26}px) scale(${1 + (1 - p) * 0.25})`}}>
                {ch}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
  const gl = glitch * (hash(f * 2.3) > 0.55 ? 1 : 0.25);
  return (
    <>
      {glitch > 0 && render('#ff3b52', -10 * gl - 2, 3 * gl, 0.7, true)}
      {glitch > 0 && render('#33e0ff', 10 * gl + 2, -3 * gl, 0.7, true)}
      {render(color, 0, 0, 1, false)}
    </>
  );
};

/** Kutipan layar bergaya serif sinematik. */
export const Quote: React.FC<{text: string; t0: number; t1: number; y: number; size?: number; color?: string; width?: number}> = ({text, t0, t1, y, size = 54, color = '#f1e6d2', width = 860}) => {
  const t = useT();
  if (t < t0 || t > t1) return null;
  const o = ramp(t, t0, t0 + 0.9) * (1 - ramp(t, t1 - 0.8, t1));
  const lift = (1 - ramp(t, t0, t0 + 1.2)) * 16;
  const w = clamp(ramp(t, t0 + 0.1, t0 + 1.4));
  return (
    <div style={{position: 'absolute', left: (1080 - width) / 2, width, top: y, textAlign: 'center', opacity: o, transform: `translateY(${lift}px)`}}>
      <div style={{position: 'absolute', left: -120, right: -120, top: -70, bottom: -50, background: 'radial-gradient(closest-side, rgba(0,0,0,.5), transparent)', zIndex: -1}} />
      <div style={{margin: '0 auto 22px', height: 2, width: width * 0.22 * w, background: 'linear-gradient(90deg,transparent,#f0b45a,transparent)'}} />
      <div style={{fontFamily: '"Cormorant Garamond", Georgia, serif', fontStyle: 'italic', fontWeight: 500, fontSize: size, lineHeight: 1.22, color, textShadow: '0 2px 10px rgba(0,0,0,.95), 0 0 36px rgba(0,0,0,.85), 0 0 60px rgba(240,180,90,.2)'}}>{text}</div>
    </div>
  );
};

/** Tulisan tangan yang "terhapus" dari kiri ke kanan. */
export const Ink: React.FC<{text: string; t0: number; dur?: number; size?: number; color?: string; style?: React.CSSProperties}> = ({text, t0, dur = 0.9, size = 64, color = '#2b2118', style}) => {
  const t = useT();
  const p = ramp(t, t0, t0 + dur);
  return (
    <div style={{fontFamily: 'Caveat, "Segoe Script", cursive', fontWeight: 600, fontSize: size, color, ...style}}>
      <span style={{display: 'inline-block', clipPath: `inset(-10% ${100 - p * 100}% -10% 0)`}}>{text}</span>
    </div>
  );
};
