import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ACTS, cuesOf} from '../script';
import {Backdrop, BigText, Camera, C, Flash, Layer, LightWipe, Particles, Person, Subs, W, ease, easeOut, loop, useT} from '../lib';

const A = ACTS[0];
const cues = cuesOf(A);
const DUR = A.end - A.start;
const IMG_IN = 1.6; // gambar muncul setelah suara

const Half: React.FC<{warm: boolean; t: number}> = ({warm, t}) => {
  const rim = warm ? C.warm : C.red;
  const topC = warm ? C.brown1 : C.bg1;
  const botC = warm ? C.brown0 : C.bg0;
  return (
    <AbsoluteFill>
      <Layer d={0.2}>
        <Backdrop top={topC} bottom={botC} t={t} fog={warm ? 'rgba(255,150,70,0.10)' : 'rgba(90,140,220,0.10)'} />
      </Layer>
      <Layer d={0.4}>
        {/* kerucut cahaya: hangat lebar-lembut vs dingin sempit-tajam */}
        <svg width={W} height={1920} style={{position: 'absolute', inset: 0}}>
          <defs>
            <linearGradient id={warm ? 'cw' : 'cc'} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={warm ? '#ffb070' : '#cfe6ff'} stopOpacity={warm ? 0.5 : 0.62} />
              <stop offset="1" stopColor={warm ? '#ff8a3d' : '#4aa8ff'} stopOpacity={0} />
            </linearGradient>
          </defs>
          <polygon
            points={warm ? '480,0 600,0 900,1150 180,1150' : '515,0 565,0 660,1150 420,1150'}
            fill={`url(#${warm ? 'cw' : 'cc'})`}
          />
          <ellipse cx={540} cy={1010} rx={warm ? 300 : 190} ry={34} fill={warm ? 'rgba(255,170,90,0.35)' : 'rgba(120,190,255,0.35)'} />
        </svg>
      </Layer>
      <Layer d={0.7}>
        {warm && (
          <div
            style={{
              position: 'absolute',
              left: 540 - 170,
              top: 640 - 170,
              width: 340,
              height: 340,
              borderRadius: '50%',
              background: 'radial-gradient(closest-side, rgba(255,190,110,0.55), rgba(255,140,60,0))',
            }}
          />
        )}
        {/* pemimpin: figur yang sama pada kedua sisi */}
        <Person x={540} y={1010} h={400} rim={rim} side="both" glow={warm ? 0.8 : 1.1} />
      </Layer>
      <Layer d={1.15}>
        <Person x={warm ? 270 : 810} y={1560} h={800} rim={rim} side={warm ? 'r' : 'l'} fill="#070910" glow={0.6} />
      </Layer>
      <Layer d={1.5}>
        <Particles t={t} n={14} color={warm ? 'rgba(255,200,140,0.6)' : 'rgba(170,210,255,0.55)'} seed={warm ? 3 : 17} />
      </Layer>
    </AbsoluteFill>
  );
};

export const Act01: React.FC = () => {
  const t = useT();
  const tImp = cues[2].end - 0.25; // bass impact pada kata "ancaman"
  const dt = t - tImp;
  const shake = dt > 0 && dt < 0.6 ? Math.sin(dt * 55) * 9 * Math.exp(-dt * 7) : 0;
  const push = ease(t, IMG_IN, DUR, 1.0, 1.12, (x) => x);
  const cam = {x: 0, y: shake, s: push};
  const reveal = ease(t, IMG_IN, IMG_IN + 2.2); // split terbuka dari tengah
  const wipeOut = ease(t, DUR - 1.6, DUR, 0, 1, (x) => x * x);
  const redFlash = dt > 0 && dt < 0.5 ? 0.35 * (1 - dt / 0.5) : 0;
  const lineH = ease(t, IMG_IN + 1.0, IMG_IN + 2.6, 0, 1700, easeOut);

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{opacity: ease(t, IMG_IN, IMG_IN + 1.2)}}>
        <Camera cam={cam}>
          <AbsoluteFill style={{clipPath: `inset(0 ${50 + (1 - reveal) * 0}% 0 0)`}}>
            <Half warm t={t} />
          </AbsoluteFill>
          <AbsoluteFill style={{clipPath: 'inset(0 0 0 50%)'}}>
            <Half warm={false} t={t} />
            <AbsoluteFill style={{background: C.red, opacity: redFlash, mixBlendMode: 'screen'}} />
          </AbsoluteFill>
        </Camera>
        {/* garis pemisah */}
        <div
          style={{
            position: 'absolute',
            left: 539,
            top: 960 - lineH / 2,
            width: 2,
            height: lineH,
            background: 'linear-gradient(180deg, rgba(255,255,255,0), rgba(255,255,255,0.85), rgba(255,255,255,0))',
            boxShadow: '0 0 18px rgba(255,255,255,0.5)',
            opacity: 0.8 + 0.2 * loop(t, 3),
          }}
        />
        <Particles t={t} n={20} seed={41} />
      </AbsoluteFill>
      <BigText
        t={t}
        start={cues[3].start}
        end={cues[4].end + 0.8}
        y={820}
        size={84}
        lines={[
          {text: 'SAME EVENT.'},
          {text: 'DIFFERENT', color: C.cyan},
          {text: 'REALITIES.', color: C.warm},
        ]}
      />
      <Subs cues={cues} t={t} />
      <Flash t={t} at={tImp} dur={0.25} color="#000" max={0.25} />
      <LightWipe p={wipeOut} y={1010} />
    </AbsoluteFill>
  );
};
