import React, {useId} from 'react';
import {clamp, hash, lerp, mix, rgba, useQ, useT, vnoise} from './core';

const uid = (s: string) => 'p' + s.replace(/[^a-zA-Z0-9]/g, '');

/* Palet tetap agar wajah, rambut, pakaian dan proporsi konsisten di semua scene */
export const LOOK = {
  aziz: {skin: '#b4845c', skinD: '#6b4630', hair: '#100c0a', lips: '#8a4f3d', iris: '#2a1a10', shirt: '#26343e', shirtD: '#121b22', collar: '#3a4b57'},
  azizYoung: {skin: '#bb8b63', skinD: '#6f4933', hair: '#100c0a', lips: '#8f5342', iris: '#2a1a10', shirt: '#e8e0cd', shirtD: '#8d836f', collar: '#f4eddc'},
  jessica: {skin: '#d6a781', skinD: '#7d5239', hair: '#1a100d', lips: '#a8493f', iris: '#33200f', shirt: '#cdbd9f', shirtD: '#6e6250', collar: '#e4d8bf'},
};

export type PortraitProps = {
  who: 'aziz' | 'jessica';
  young?: boolean; // Aziz muda: koko putih + peci
  x: number;
  y: number;
  w: number;
  gx?: number; // arah pandang -1..1
  gy?: number;
  brow?: number; // -1 sedih/khawatir .. 1 serius
  smile?: number; // -1..1
  open?: number; // mulut terbuka 0..1
  talk?: number; // 0..1 gerak bibir bicara
  eye?: number; // kelopak 0..1
  turn?: number; // -1..1 pura-pura 3/4
  tilt?: number; // derajat
  ld?: number; // arah cahaya utama -1 kiri .. 1 kanan
  lightColor?: string;
  light?: number; // intensitas 0..1
  contrast?: number; // kekerasan bayangan 0..1
  rim?: string;
  rimSide?: number;
  rimAmt?: number;
  mirror?: boolean;
  dim?: number; // gelapkan tambahan 0..1
  seed?: number;
  opacity?: number;
};

export const Portrait: React.FC<PortraitProps> = ({
  who,
  young = false,
  x,
  y,
  w,
  gx = 0,
  gy = 0,
  brow = 0,
  smile = 0,
  open = 0,
  talk = 0,
  eye = 1,
  turn = 0,
  tilt = 0,
  ld = 0.6,
  lightColor = '#ffc98a',
  light = 0.8,
  contrast = 0.6,
  rim,
  rimSide = -1,
  rimAmt = 0.8,
  mirror = false,
  dim = 0,
  seed = 0,
  opacity = 1,
}) => {
  const t = useT();
  const q = useQ();
  const id = uid(useId());
  const L = who === 'jessica' ? LOOK.jessica : young ? LOOK.azizYoung : LOOK.aziz;
  const isJ = who === 'jessica';
  const lightDir = mirror ? -ld : ld;
  const rimDir = mirror ? -rimSide : rimSide;

  // gerak hidup: napas, goyang kepala, kedip, sakadik
  const breathe = Math.sin(t * 1.25 + seed) * 2.2;
  const swayX = vnoise(t * 0.35 + seed, 11) * 3;
  const swayR = vnoise(t * 0.3 + seed, 12) * 0.6;
  const ph = (t + seed * 1.7) % 3.6;
  const blink = ph > 3.38 ? Math.sin(((ph - 3.38) / 0.22) * Math.PI) : 0;
  const ph2 = (t * 0.83 + seed * 2.9 + 1.3) % 7.3;
  const blink2 = ph2 > 7.1 ? Math.sin(((ph2 - 7.1) / 0.2) * Math.PI) : 0;
  const bl = Math.max(blink, blink2 * 0.9);
  const eyeOpen = clamp(eye * (1 - bl) + 0.04, 0.05, 1);
  const sx = gx + vnoise(t * 0.6 + seed, 5) * 0.12;
  const sy = gy + vnoise(t * 0.5 + seed, 6) * 0.08;
  const mouthOpen = clamp(open + talk * (0.15 + 0.85 * Math.abs(vnoise(t * 8.5 + seed, 9))) * (Math.abs(Math.sin(t * 3.1 + seed)) > 0.15 ? 1 : 0.3), 0, 1);
  const T = turn * 18;

  // geometri
  const FACE = 'M300 140 C380 140 416 205 414 280 C412 358 382 438 300 478 C218 438 188 358 186 280 C184 205 220 140 300 140 Z';
  const TORSO = isJ
    ? 'M50 800 C50 668 128 606 252 580 L348 580 C472 606 550 668 550 800 Z'
    : 'M30 800 C30 664 116 600 250 576 L350 576 C484 600 570 664 570 800 Z';
  const NECK = 'M244 462 L244 590 C268 618 332 618 356 590 L356 462 Z';
  const HAIR_FRONT_A = 'M190 296 C174 190 226 110 302 108 C382 108 430 190 410 296 C404 238 388 204 352 188 C318 174 270 174 236 196 C210 214 196 252 190 296 Z';
  const HAIR_FRONT_J = 'M192 300 C178 192 230 112 304 110 C380 110 424 192 408 300 C400 236 378 198 340 180 C304 166 262 176 238 198 C214 218 200 256 192 300 Z M258 124 C302 146 352 170 398 262 C382 204 350 160 300 136 Z';
  const HAIR_BACK_J = 'M168 260 C146 128 232 66 304 66 C384 66 458 128 432 260 L458 540 C462 620 446 690 482 790 L118 790 C154 690 138 620 142 540 Z';
  const PECI = 'M204 216 L212 108 C252 88 352 88 392 108 L400 216 C352 200 252 200 204 216 Z';

  const silhouette = (fill: string) => (
    <g fill={fill}>
      {isJ && <path d={HAIR_BACK_J} />}
      <path d={TORSO} />
      <path d={NECK} />
      <path d={FACE} />
      <path d={isJ ? HAIR_FRONT_J : young ? PECI : HAIR_FRONT_A} />
    </g>
  );

  // mulut
  const cY = 404 - smile * 9;
  const mY = cY + smile * 14 + 2;
  const lowY = mY + 12 + mouthOpen * 24;
  const mouthLine = `M268 ${cY} Q300 ${mY} 332 ${cY}`;
  const mouthLower = `M270 ${cY + 2} Q300 ${lowY} 330 ${cY + 2}`;
  const lipUpperY = mY - 4;

  const darkA = clamp((1 - light) * 0.75 + dim, 0, 0.92);
  const shA = 0.2 + contrast * 0.55;

  const eyeEl = (cx: number, side: number) => {
    const ey = 264;
    const ry = 11 * eyeOpen;
    const squint = (1 - eye) * 3;
    const ix = cx + sx * 7 + T * 0.08;
    const iy = ey + sy * 4;
    return (
      <g key={cx}>
        <clipPath id={`${id}e${side}`}>
          <path d={`M${cx - 23} ${ey} Q${cx} ${ey - ry * 1.9} ${cx + 23} ${ey} Q${cx} ${ey + ry * 1.5} ${cx - 23} ${ey} Z`} />
        </clipPath>
        <path d={`M${cx - 23} ${ey} Q${cx} ${ey - ry * 1.9} ${cx + 23} ${ey} Q${cx} ${ey + ry * 1.5} ${cx - 23} ${ey} Z`} fill="#e9e0d1" />
        <g clipPath={`url(#${id}e${side})`}>
          <circle cx={ix} cy={iy} r={10.5} fill={L.iris} />
          <circle cx={ix} cy={iy} r={5} fill="#0a0604" />
          <circle cx={ix - 3.2} cy={iy - 3.4} r={2.1} fill="#fff" opacity={0.85} />
          <rect x={cx - 26} y={ey - 16} width={52} height={16 - ry * 0.95 + squint} fill={L.skin} opacity={0.0} />
        </g>
        {/* kelopak atas + bayangan lipatan */}
        <path d={`M${cx - 25} ${ey + 1} Q${cx} ${ey - ry * 2.1 - squint} ${cx + 25} ${ey + 1}`} fill="none" stroke="#150d09" strokeWidth={3.4} strokeLinecap="round" />
        <path d={`M${cx - 22} ${ey - ry * 1.5 - 7} Q${cx} ${ey - ry * 2.4 - 12} ${cx + 22} ${ey - ry * 1.5 - 7}`} fill="none" stroke={L.skinD} strokeWidth={3} opacity={0.35} strokeLinecap="round" />
        <path d={`M${cx - 20} ${ey + 8} Q${cx} ${ey + 12 + ry * 0.4} ${cx + 20} ${ey + 8}`} fill="none" stroke={L.skinD} strokeWidth={2} opacity={0.3} strokeLinecap="round" />
      </g>
    );
  };

  const browPath = (side: -1 | 1) => {
    const oc = 300 + side * 76; // ujung luar
    const ic = 300 + side * 14; // ujung dalam
    const oy = 241 - brow * -3 + (isJ ? 2 : 0);
    const iy = 239 + brow * 9;
    return `M${oc} ${oy} Q${300 + side * 44} ${Math.min(oy, iy) - 8 - (isJ ? 0 : 1)} ${ic} ${iy}`;
  };

  const stubble = !isJ && !young;
  const dots = stubble ? Array.from({length: q === 0 ? 40 : 110}).map((_, i) => {
    const a = hash(i * 1.7 + 3) * Math.PI;
    const r = 30 + hash(i * 2.9) * 80;
    const px = 300 + Math.cos(a) * r * (0.9 + hash(i) * 0.3);
    const py = 402 + Math.sin(a) * r * 0.62 + 4;
    if (py < 372 || py > 470) return null;
    return <circle key={i} cx={px} cy={py} r={0.9 + hash(i * 5) * 0.8} fill="#0d0907" opacity={0.28 + hash(i * 7) * 0.3} />;
  }) : null;

  const gradX1 = lightDir > 0 ? 0 : 1;
  const gradX2 = lightDir > 0 ? 1 : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: (w * 800) / 600,
        opacity,
        transform: `${mirror ? 'scaleX(-1) ' : ''}translateX(${swayX}px)`,
        transformOrigin: '50% 100%',
      }}
    >
      <svg viewBox="0 0 600 800" width={w} height={(w * 800) / 600} style={{overflow: 'visible', display: 'block'}}>
        <defs>
          <clipPath id={`${id}fig`}>
            <path d={TORSO} />
            <path d={NECK} />
            <path d={FACE} />
            {isJ && <path d={HAIR_BACK_J} />}
            <path d={isJ ? HAIR_FRONT_J : young ? PECI : HAIR_FRONT_A} />
          </clipPath>
          <clipPath id={`${id}face`}>
            <path d={FACE} />
          </clipPath>
          <linearGradient id={`${id}sh`} x1={gradX1} y1="0" x2={gradX2} y2="0">
            <stop offset="0" stopColor="#03050b" stopOpacity={shA} />
            <stop offset="0.5" stopColor="#03050b" stopOpacity={shA * 0.28} />
            <stop offset="1" stopColor="#03050b" stopOpacity={0} />
          </linearGradient>
          <radialGradient id={`${id}key`} cx={0.5 + lightDir * 0.3} cy="0.38" r="0.62">
            <stop offset="0" stopColor={lightColor} stopOpacity={0.55 * light} />
            <stop offset="1" stopColor={lightColor} stopOpacity={0} />
          </radialGradient>
          <linearGradient id={`${id}skin`} x1={gradX1} y1="0" x2={gradX2} y2="0">
            <stop offset="0" stopColor={L.skinD} />
            <stop offset="0.45" stopColor={mix(L.skinD, L.skin, 0.65)} />
            <stop offset="1" stopColor={L.skin} />
          </linearGradient>
          <linearGradient id={`${id}neck`} x1={gradX1} y1="0" x2={gradX2} y2="0">
            <stop offset="0" stopColor={mix(L.skinD, '#000000', 0.25)} />
            <stop offset="0.6" stopColor={L.skinD} />
            <stop offset="1" stopColor={mix(L.skinD, L.skin, 0.45)} />
          </linearGradient>
          <filter id={`${id}blur`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <filter id={`${id}blur2`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
        </defs>

        <g transform={`translate(0 ${breathe * 0.3}) rotate(${tilt + swayR} 300 600)`}>
          {/* halo rim di belakang tokoh */}
          {rim && (
            <g filter={q > 0 ? `url(#${id}blur)` : undefined} opacity={rimAmt} transform={`translate(${rimDir * 7} -2)`}>
              {silhouette(rim)}
            </g>
          )}

          {isJ && <path d={HAIR_BACK_J} fill={L.hair} />}

          {/* leher (digambar sebelum badan agar bertumpu di bahu) */}
          <path d={NECK} fill={`url(#${id}neck)`} />
          <ellipse cx={300} cy={494} rx={72} ry={26} fill="#05060a" opacity={0.34} filter={q > 0 ? `url(#${id}blur)` : undefined} />
          {/* badan */}
          <g transform={`translate(0 ${breathe})`}>
            <path d={TORSO} fill={L.shirt} />
            <path d={TORSO} fill={L.shirtD} opacity={0.45} />
            {isJ ? (
              <>
                <path d="M252 580 C268 650 290 700 300 800 L180 800 C196 700 232 640 252 580 Z" fill={L.shirtD} opacity={0.5} />
                <path d="M348 580 C332 650 310 700 300 800 L420 800 C404 700 368 640 348 580 Z" fill={L.shirtD} opacity={0.5} />
                <path d="M252 580 C270 612 330 612 348 580 L336 640 C316 660 284 660 264 640 Z" fill={mix(L.skinD, L.skin, 0.4)} opacity={0.95} />
              </>
            ) : young ? (
              <>
                <path d="M258 584 C276 612 324 612 342 584 L342 700 L258 700 Z" fill={L.collar} opacity={0.55} />
                <path d="M300 612 L300 800" stroke={L.shirtD} strokeWidth={3} opacity={0.5} />
                <circle cx={300} cy={650} r={3.5} fill={L.shirtD} opacity={0.7} />
                <circle cx={300} cy={700} r={3.5} fill={L.shirtD} opacity={0.7} />
              </>
            ) : (
              <>
                <path d="M254 584 L300 700 L346 584 C330 606 270 606 254 584 Z" fill="#161e25" />
                <path d="M254 584 L214 640 L262 654 L300 700 Z" fill={L.collar} opacity={0.55} />
                <path d="M346 584 L386 640 L338 654 L300 700 Z" fill={L.collar} opacity={0.4} />
              </>
            )}
          </g>


          {/* telinga */}
          <ellipse cx={188} cy={300} rx={14} ry={30} fill={L.skinD} />
          <ellipse cx={412} cy={300} rx={14} ry={30} fill={L.skinD} />

          {/* wajah */}
          <path d={FACE} fill={`url(#${id}skin)`} />
          <g clipPath={`url(#${id}face)`}>
            {/* sisi bayangan alami + tulang pipi */}
            <ellipse cx={300 - lightDir * 78} cy={338} rx={46} ry={72} fill="#12090a" opacity={0.18 + contrast * 0.12} filter={q > 0 ? `url(#${id}blur2)` : undefined} />
            <ellipse cx={300 + lightDir * 66} cy={316} rx={34} ry={50} fill={lightColor} opacity={0.1 + light * 0.12} filter={q > 0 ? `url(#${id}blur2)` : undefined} />
            {isJ && <ellipse cx={252} cy={344} rx={26} ry={16} fill="#c4574a" opacity={0.18} filter={q > 0 ? `url(#${id}blur)` : undefined} />}
            {isJ && <ellipse cx={348} cy={344} rx={26} ry={16} fill="#c4574a" opacity={0.18} filter={q > 0 ? `url(#${id}blur)` : undefined} />}
            {/* bayangan bawah rambut/peci di dahi */}
            <rect x={190} y={150} width={220} height={60} fill="#0a0504" opacity={0.28} filter={q > 0 ? `url(#${id}blur2)` : undefined} />
            {stubble && <ellipse cx={300} cy={430} rx={96} ry={58} fill="#120c09" opacity={0.3} filter={q > 0 ? `url(#${id}blur2)` : undefined} />}
            {dots}
          </g>

          {/* fitur wajah (3/4 lewat 'turn') */}
          <g transform={`translate(${T} 0)`}>
            {eyeEl(256, 0)}
            {eyeEl(344, 1)}
            <path d={browPath(-1)} fill="none" stroke={L.hair} strokeWidth={isJ ? 7.5 : 10.5} strokeLinecap="round" opacity={0.95} />
            <path d={browPath(1)} fill="none" stroke={L.hair} strokeWidth={isJ ? 7.5 : 10.5} strokeLinecap="round" opacity={0.95} />
            {/* hidung */}
            <path d="M300 262 C296 296 292 322 290 344" fill="none" stroke={lightColor} strokeWidth={5} opacity={0.14 * light} strokeLinecap="round" />
            <path d={`M${300 - lightDir * 14} 270 C${300 - lightDir * 20} 304 ${300 - lightDir * 20} 330 ${300 - lightDir * 18} 346`} fill="none" stroke={L.skinD} strokeWidth={6} opacity={0.35} strokeLinecap="round" />
            <path d="M276 350 Q286 364 300 362 Q314 364 324 350" fill="none" stroke={L.skinD} strokeWidth={3.6} opacity={0.6} strokeLinecap="round" />
            <ellipse cx={288} cy={354} rx={4.5} ry={2.6} fill="#1a0e09" opacity={0.7} />
            <ellipse cx={312} cy={354} rx={4.5} ry={2.6} fill="#1a0e09" opacity={0.7} />
            <ellipse cx={300} cy={379} rx={15} ry={4} fill={L.skinD} opacity={0.25} />
            {/* kumis tipis Aziz dewasa */}
            {stubble && <path d="M268 392 Q300 380 332 392 Q300 398 268 392 Z" fill="#0d0907" opacity={0.55} />}
            {/* mulut */}
            {mouthOpen > 0.06 && <path d={`${mouthLine} L330 ${cY + 2} Q300 ${lowY} 270 ${cY + 2} Z`} fill="#1e0b0a" />}
            {mouthOpen > 0.3 && <path d={`M276 ${cY + 1} Q300 ${mY + 3} 324 ${cY + 1} L322 ${cY + 7} Q300 ${mY + 9} 278 ${cY + 7} Z`} fill="#e9dfcf" opacity={0.85} />}
            <path d={`M270 ${cY + 1} Q300 ${mY + (isJ ? 1 : 4)} 330 ${cY + 1} Q300 ${lowY + 1} 270 ${cY + 1} Z`} fill="none" />
            <path d={mouthLower} fill="none" stroke={L.lips} strokeWidth={isJ ? 9 : 7.5} strokeLinecap="round" opacity={mouthOpen > 0.1 ? 1 : 0.85} />
            <path d={mouthLine} fill="none" stroke={mix(L.lips, '#1a0909', 0.55)} strokeWidth={3.6} strokeLinecap="round" />
            <path d={`M282 ${lipUpperY + 6} Q300 ${lipUpperY - 4} 318 ${lipUpperY + 6}`} fill="none" stroke={L.lips} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
          </g>

          {/* rambut depan / peci */}
          {isJ ? (
            <>
              <path d={HAIR_FRONT_J} fill={L.hair} />
              <path d="M186 300 C170 420 160 520 148 650 C172 626 204 590 218 540 C230 470 216 380 208 322 Z" fill={L.hair} />
              <path d="M414 300 C430 420 440 520 452 650 C428 626 396 590 382 540 C370 470 384 380 392 322 Z" fill={L.hair} />
              <path d="M240 150 C280 138 330 140 370 170" fill="none" stroke="#6a4a3c" strokeWidth={2.4} opacity={0.4} strokeLinecap="round" />
            </>
          ) : young ? (
            <>
              <path d={PECI} fill="#15110f" />
              <path d="M214 120 C256 98 346 98 388 120" fill="none" stroke="#3a322a" strokeWidth={4} opacity={0.6} />
              <path d="M206 206 C256 192 346 192 398 206" fill="none" stroke="#2d2822" strokeWidth={5} opacity={0.5} />
              <path d="M190 292 C188 262 194 236 206 216 L212 262 Z" fill={L.hair} />
              <path d="M410 292 C412 262 406 236 394 216 L388 262 Z" fill={L.hair} />
            </>
          ) : (
            <>
              <path d={HAIR_FRONT_A} fill={L.hair} />
              <path d="M240 150 C284 136 336 142 376 176" fill="none" stroke="#5b4638" strokeWidth={2.4} opacity={0.35} strokeLinecap="round" />
            </>
          )}

          {/* pencahayaan terpadu */}
          <g clipPath={`url(#${id}fig)`}>
            <rect x={0} y={0} width={600} height={800} fill={`url(#${id}sh)`} />
            <rect x={0} y={0} width={600} height={800} fill={`url(#${id}key)`} style={{mixBlendMode: 'overlay'}} />
            <rect x={0} y={0} width={600} height={800} fill="#03040a" opacity={darkA} />
                      </g>
        </g>
      </svg>
    </div>
  );
};

/* ─────────────────────── Siluet berjalan ─────────────────────── */
export const Walker: React.FC<{
  who: 'aziz' | 'jessica' | 'extra';
  x: number; // posisi tengah
  y: number; // garis tanah
  h?: number; // tinggi px
  ph: number; // fase langkah (radian)
  view?: 'back' | 'side';
  mirror?: boolean;
  color?: string;
  rim?: string;
  rimSide?: number;
  rimAmt?: number;
  opacity?: number;
  blur?: number;
  hair?: 'short' | 'long' | 'hijab';
}> = ({who, x, y, h = 700, ph, view = 'side', mirror = false, color = '#0c0e15', rim = '#ffc07a', rimSide = 1, rimAmt = 0.9, opacity = 1, blur = 0, hair}) => {
  const id = uid(useId());
  const q = useQ();
  const k = h / 560;
  const hx = 120;
  const hipY = 282;
  const bob = -Math.abs(Math.sin(ph)) * 5;
  const proj = view === 'back' ? 0.14 : 1;
  const hairStyle = hair ?? (who === 'jessica' ? 'long' : who === 'aziz' ? 'short' : 'short');
  const legPts = (p: number, hipX: number) => {
    const th = (19 * Math.sin(p) * Math.PI) / 180;
    const flex = (30 * Math.max(0, Math.cos(p)) * Math.PI) / 180;
    const phi = th - flex;
    const kx = hipX + 128 * Math.sin(th) * proj;
    const ky = hipY + 128 * Math.cos(th);
    const ax = kx + 118 * Math.sin(phi) * proj;
    const ay = ky + 118 * Math.cos(phi);
    return {kx, ky, ax, ay, phi};
  };
  const armPts = (p: number, shX: number) => {
    const th = (16 * Math.sin(p + Math.PI) * Math.PI) / 180;
    const flex = (14 * Math.PI) / 180 + (14 * Math.max(0, Math.cos(p + Math.PI)) * Math.PI) / 180;
    const ex = shX + 88 * Math.sin(th) * proj;
    const ey = 120 + 88 * Math.cos(th);
    const fx = ex + 82 * Math.sin(th + flex) * proj;
    const fy = ey + 82 * Math.cos(th + flex);
    return {ex, ey, fx, fy};
  };
  const shW = who === 'jessica' ? 38 : 46;
  const hipW = view === 'back' ? 15 : 3;
  const lA = legPts(ph, hx - hipW);
  const lB = legPts(ph + Math.PI, hx + hipW);
  const aA = armPts(ph, hx - (view === 'back' ? shW - 6 : 4));
  const aB = armPts(ph + Math.PI, hx + (view === 'back' ? shW - 6 : 4));
  const jacket = who === 'extra' ? color : color;
  const toe = (l: {ax: number; ay: number; phi: number}) => ({x: l.ax + (view === 'back' ? 0 : 34), y: l.ay + 4});

  const draw = (col: string) => (
    <g transform={`translate(0 ${bob})`} fill={col} stroke={col} strokeLinecap="round" strokeLinejoin="round">
      {/* kaki belakang */}
      <path d={`M${hx - hipW} ${hipY} L${lB.kx} ${lB.ky} L${lB.ax} ${lB.ay}`} fill="none" strokeWidth={30} />
      <path d={`M${lB.ax - 12} ${lB.ay + 6} L${toe(lB).x} ${toe(lB).y + 6}`} fill="none" strokeWidth={16} />
      {/* lengan belakang */}
      <path d={`M${hx + (view === 'back' ? shW - 6 : 4)} 122 L${aB.ex} ${aB.ey} L${aB.fx} ${aB.fy}`} fill="none" strokeWidth={19} />
      {/* kaki depan */}
      <path d={`M${hx + hipW} ${hipY} L${lA.kx} ${lA.ky} L${lA.ax} ${lA.ay}`} fill="none" strokeWidth={30} />
      <path d={`M${lA.ax - 12} ${lA.ay + 6} L${toe(lA).x} ${toe(lA).y + 6}`} fill="none" strokeWidth={16} />
      {/* torso */}
      <path
        d={
          who === 'jessica'
            ? `M${hx - shW} 122 C${hx - shW} 104 ${hx - 14} 100 ${hx} 100 C${hx + 14} 100 ${hx + shW} 104 ${hx + shW} 122 C${hx + shW - 4} 190 ${hx + 24} 230 ${hx + 32} 306 Q${hx} 318 ${hx - 32} 306 C${hx - 24} 230 ${hx - shW + 4} 190 ${hx - shW} 122 Z`
            : `M${hx - shW} 120 C${hx - shW} 100 ${hx - 16} 98 ${hx} 98 C${hx + 16} 98 ${hx + shW} 100 ${hx + shW} 120 C${hx + shW - 2} 190 ${hx + 30} 236 ${hx + 38} 312 Q${hx} 326 ${hx - 38} 312 C${hx - 30} 236 ${hx - shW + 2} 190 ${hx - shW} 120 Z`
        }
        stroke="none"
      />
      {/* leher + kepala */}
      <rect x={hx - 9} y={88} width={18} height={26} stroke="none" />
      <ellipse cx={hx + (view === 'side' ? 3 : 0)} cy={64} rx={view === 'side' ? 22 : 24} ry={28} stroke="none" />
      {hairStyle === 'long' && <path d={`M${hx - 30} 56 C${hx - 34} 10 ${hx + 34} 10 ${hx + 30} 56 L${hx + 36} 176 Q${hx} 192 ${hx - 36} 176 Z`} stroke="none" />}
      {hairStyle === 'hijab' && <path d={`M${hx - 32} 62 C${hx - 40} 6 ${hx + 40} 6 ${hx + 32} 62 L${hx + 44} 170 Q${hx} 184 ${hx - 44} 170 Z`} stroke="none" />}
      {/* lengan depan */}
      <path d={`M${hx - (view === 'back' ? shW - 6 : 4)} 122 L${aA.ex} ${aA.ey} L${aA.fx} ${aA.fy}`} fill="none" strokeWidth={19} />
    </g>
  );

  return (
    <div style={{position: 'absolute', left: x - (240 * k) / 2, top: y - h, width: 240 * k, height: h, transform: mirror ? 'scaleX(-1)' : undefined, opacity, filter: blur ? `blur(${blur}px)` : undefined}}>
      <svg viewBox="0 0 240 560" width={240 * k} height={h} style={{overflow: 'visible', display: 'block'}}>
        <defs>
          <filter id={`${id}b`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.2" />
          </filter>
        </defs>
        {/* bayangan lantai */}
        <ellipse cx={hx + 6} cy={548} rx={70} ry={9} fill="#000" opacity={0.35} />
        {q > 0 && <g filter={`url(#${id}b)`} opacity={rimAmt} transform={`translate(${(mirror ? -rimSide : rimSide) * 4} -1)`}>{draw(rim)}</g>}
        {draw(jacket)}
      </svg>
    </div>
  );
};

/* ─────────────────────── Figur keluarga (siluet hangat) ─────────────────────── */
export type BustKind = 'peci' | 'hijab' | 'short' | 'long' | 'kid' | 'bald';
export const Bust: React.FC<{kind: BustKind; x: number; y: number; w: number; tone?: string; light?: string; ld?: number; mirror?: boolean; dim?: number; cloth?: string; nod?: number; seed?: number; rim?: string}> = ({
  kind,
  x,
  y,
  w,
  tone = '#b07a50',
  light = '#ffb868',
  ld = 0.7,
  mirror = false,
  dim = 0.35,
  cloth = '#3a2f2a',
  nod = 0,
  seed = 0,
  rim,
}) => {
  const t = useT();
  const id = uid(useId());
  const bob = Math.sin(t * 1.1 + seed) * 2 + nod * Math.sin(t * 0.8 + seed * 3) * 3;
  const lx = mirror ? -ld : ld;
  const hairC = '#0f0b09';
  const hijabC = '#cfc3ad';
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: (w * 360) / 300, transform: mirror ? 'scaleX(-1)' : undefined}}>
      <svg viewBox="0 0 300 360" width={w} height={(w * 360) / 300} style={{overflow: 'visible', display: 'block'}}>
        <defs>
          <linearGradient id={`${id}g`} x1={lx > 0 ? 0 : 1} y1="0" x2={lx > 0 ? 1 : 0} y2="0">
            <stop offset="0" stopColor="#000" stopOpacity={0.62 + dim * 0.3} />
            <stop offset="0.6" stopColor="#000" stopOpacity={0.15 + dim * 0.2} />
            <stop offset="1" stopColor={light} stopOpacity={0.28} />
          </linearGradient>
          <clipPath id={`${id}c`}>
            <path d="M10 360 C10 280 70 238 150 230 C230 238 290 280 290 360 Z" />
            <ellipse cx={150} cy={118} rx={58} ry={72} />
            {kind === 'hijab' && <path d="M82 122 C78 40 222 40 218 122 C226 200 250 232 270 300 L30 300 C50 232 74 200 82 122 Z" />}
            {kind === 'long' && <path d="M84 110 C80 30 220 30 216 110 L232 250 L68 250 Z" />}
          </clipPath>
        </defs>
        {rim && <g opacity={0.7} style={{filter: 'blur(3px)'}} transform="translate(5 -2)"><ellipse cx={150} cy={118} rx={58} ry={72} fill={rim} /><path d="M10 360 C10 280 70 238 150 230 C230 238 290 280 290 360 Z" fill={rim} /></g>}
        <g transform={`translate(0 ${bob})`}>
          {kind === 'long' && <path d="M82 112 C76 28 224 28 218 112 L236 262 L64 262 Z" fill={hairC} />}
          <path d="M10 360 C10 280 70 238 150 230 C230 238 290 280 290 360 Z" fill={kind === 'hijab' ? '#8d7e6a' : cloth} />
          <rect x={124} y={170} width={52} height={70} fill={tone} />
          {kind === 'hijab' ? (
            <>
              <path d="M82 122 C78 40 222 40 218 122 C226 200 250 232 270 300 L30 300 C50 232 74 200 82 122 Z" fill={hijabC} />
              <ellipse cx={150} cy={126} rx={44} ry={56} fill={tone} />
              <path d="M104 100 C120 80 180 80 196 100 C186 90 114 90 104 100 Z" fill={hijabC} />
            </>
          ) : (
            <ellipse cx={150} cy={118} rx={50} ry={62} fill={tone} />
          )}
          {kind === 'peci' && <path d="M98 78 L102 22 C126 10 174 10 198 22 L202 78 C174 68 126 68 98 78 Z" fill="#14100e" />}
          {kind === 'short' && <path d="M96 100 C90 40 124 24 150 24 C180 24 210 42 204 100 C198 70 184 56 150 54 C118 56 102 72 96 100 Z" fill={hairC} />}
          {kind === 'kid' && <path d="M100 96 C96 44 126 32 150 32 C176 32 204 46 200 96 C192 72 180 62 150 60 C122 62 106 74 100 96 Z" fill={hairC} />}
          {kind === 'long' && <path d="M96 100 C92 38 126 24 152 24 C182 24 210 40 204 100 C198 70 184 54 152 52 C120 54 104 72 96 100 Z" fill={hairC} />}
          <g clipPath={`url(#${id}c)`}>
            <rect x={0} y={0} width={300} height={360} fill={`url(#${id}g)`} />
            <rect x={0} y={0} width={300} height={360} fill="#04040a" opacity={dim * 0.5} />
          </g>
        </g>
      </svg>
    </div>
  );
};

/** Tangan memegang foto (extreme close-up) */
export const Hand: React.FC<{x: number; y: number; w: number; mirror?: boolean; rot?: number; skin?: string; light?: string}> = ({x, y, w, mirror, rot = 0, skin = '#b4845c', light = '#ffc98a'}) => {
  const id = uid(useId());
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: w * 1.1, transform: `${mirror ? 'scaleX(-1) ' : ''}rotate(${rot}deg)`, transformOrigin: '50% 50%'}}>
      <svg viewBox="0 0 400 440" width={w} height={w * 1.1} style={{overflow: 'visible'}}>
        <defs>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={mix(skin, light, 0.3)} />
            <stop offset="0.55" stopColor={skin} />
            <stop offset="1" stopColor="#4d2f1f" />
          </linearGradient>
        </defs>
        {/* telapak + jari-jari melingkar ke tepi foto */}
        <path d="M-40 440 C-20 300 40 220 120 190 C190 166 250 176 290 150 C320 130 330 100 316 70 C330 66 352 82 356 112 C362 156 330 204 280 230 C230 256 180 262 150 300 C120 340 100 400 110 440 Z" fill={`url(#${id}s)`} />
        <path d="M290 150 C320 130 330 100 316 70" fill="none" stroke="#3a2216" strokeWidth={3} opacity={0.5} />
        <rect x={238} y={70} width={72} height={30} rx={15} fill={`url(#${id}s)`} transform="rotate(-62 270 84)" />
        <path d="M300 78 C310 70 322 72 328 84" fill="none" stroke="#e8cdb5" strokeWidth={5} opacity={0.5} strokeLinecap="round" />
      </svg>
    </div>
  );
};

export const _unused = {lerp, rgba};
