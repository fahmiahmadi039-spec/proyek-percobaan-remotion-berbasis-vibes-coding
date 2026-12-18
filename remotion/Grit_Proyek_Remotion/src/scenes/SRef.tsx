import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Fog, W, H, ease, seg, useT} from '../lib';

export const DURREF = 8;

const REFS = [
  {t: 'Duckworth, A. (2016). Grit: The Power of Passion and Perseverance. Scribner.', u: 'simonandschuster.com/books/Grit/Angela-Duckworth/9781501111105'},
  {t: 'Angela Duckworth. Grit (halaman resmi penulis: definisi grit dan FAQ empat aset).', u: 'angeladuckworth.com/grit'},
  {t: 'TED Talk: Angela Lee Duckworth. Grit: The Power of Passion and Perseverance (2013).', u: 'ted.com/talks/angela_lee_duckworth_grit_the_power_of_passion_and_perseverance'},
  {t: 'TED-Ed: Grit, The Power of Passion and Perseverance.', u: 'ed.ted.com/lessons/grit-the-power-of-passion-and-perseverance-angela-lee-duckworth'},
];

export const SRef: React.FC = () => {
  const t = useT();
  const fadeIn = ease(seg(t, 0, 0.8));
  const fadeOut = 1 - ease(seg(t, DURREF - 0.8, DURREF));
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg,#0b1424,#070b14)`, opacity: fadeIn * fadeOut}}>
      <Fog t={t} y={1200} opacity={0.06} />
      <div style={{position: 'absolute', left: 80, top: 190, width: 920, fontFamily: 'Montserrat', color: C.cream}}>
        <div style={{fontWeight: 800, fontSize: 56, letterSpacing: 8, color: C.amber}}>REFERENSI</div>
        <div style={{width: 120, height: 5, background: C.amber, margin: '20px 0 34px'}} />
        {REFS.map((r, i) => (
          <div key={i} style={{marginBottom: 34, opacity: ease(seg(t, 0.6 + i * 0.5, 1.2 + i * 0.5))}}>
            <div style={{fontWeight: 600, fontSize: 38, lineHeight: 1.3}}>{r.t}</div>
            <div style={{fontWeight: 600, fontSize: 27, color: C.tealLite, marginTop: 8, wordBreak: 'break-all'}}>{r.u}</div>
          </div>
        ))}
        <div style={{fontWeight: 600, fontSize: 30, lineHeight: 1.4, color: 'rgba(244,241,234,0.72)', marginTop: 40, opacity: ease(seg(t, 3.2, 3.8))}}>
          Naskah ini adaptasi orisinal gagasan buku Grit, bukan salinan atau terjemahan. Saran praktis tentang tekun versus keras kepala dan sistem mingguan adalah pengembangan naskah, bukan kutipan buku.
        </div>
      </div>
    </AbsoluteFill>
  );
};
