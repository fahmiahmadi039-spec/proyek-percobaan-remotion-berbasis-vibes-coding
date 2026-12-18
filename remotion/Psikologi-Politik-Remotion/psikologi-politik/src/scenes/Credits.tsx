import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT, ease, useT} from '../lib';

const REFS = [
  'Tajfel & Turner — Social Identity Theory',
  'Lodge & Taber — The Rationalizing Voter (2013)',
  'Ditto et al. — Partisan Bias in Political Judgment (2025)',
];

export const Credits: React.FC = () => {
  const t = useT();
  const o = ease(t, 0, 0.6) * (1 - ease(t, 2.4, 3.0));
  return (
    <AbsoluteFill style={{background: '#000', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{opacity: o, textAlign: 'center', fontFamily: FONT, color: C.text}}>
        <div style={{fontWeight: 800, fontSize: 24, letterSpacing: 10, opacity: 0.7, marginBottom: 30}}>REFERENCES</div>
        {REFS.map((r) => (
          <div key={r} style={{fontWeight: 600, fontSize: 26, lineHeight: 1.7, opacity: 0.85}}>
            {r}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
