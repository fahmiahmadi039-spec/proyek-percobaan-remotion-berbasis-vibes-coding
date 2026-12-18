import React from 'react';
import {AbsoluteFill, Composition, Sequence, registerRoot} from 'remotion';
import {FPS, FontGate, Film, W, H} from './lib';
import {S01, DUR1} from './scenes/S01';
import {S02, DUR2} from './scenes/S02';
import {S03, DUR3} from './scenes/S03';
import {S04, DUR4} from './scenes/S04';
import {S05, DUR5} from './scenes/S05';
import {S06, DUR6} from './scenes/S06';
import {S07, DUR7} from './scenes/S07';
import {S08, DUR8} from './scenes/S08';
import {S09, DUR9} from './scenes/S09';
import {S10, DUR10} from './scenes/S10';
import {S11, DUR11} from './scenes/S11';
import {S12, DUR12} from './scenes/S12';
import {SRef, DURREF} from './scenes/SRef';

export const SCENES: [React.FC, number, number][] = [
  [S01, DUR1, 110],
  [S02, DUR2, 110],
  [S03, DUR3, 110],
  [S04, DUR4, 110],
  [S05, DUR5, 110],
  [S06, DUR6, 110],
  [S07, DUR7, 110],
  [S08, DUR8, 110],
  [S09, DUR9, 110],
  [S10, DUR10, 110],
  [S11, DUR11, 110],
  [S12, DUR12, 110],
  [SRef, DURREF, 70],
];

export const TOTAL = SCENES.reduce((s, x) => s + x[1], 0);
export const STARTS = SCENES.map((_, i) => SCENES.slice(0, i).reduce((s, x) => s + x[1], 0));

const Main: React.FC = () => (
  <FontGate>
    <AbsoluteFill style={{background: '#000'}}>
      {SCENES.map(([Comp, d, lb], i) => (
        <Sequence key={i} from={Math.round(STARTS[i] * FPS)} durationInFrames={Math.round(d * FPS)}>
          <Comp />
          <Film lb={lb} />
        </Sequence>
      ))}
    </AbsoluteFill>
  </FontGate>
);

const Root: React.FC = () => <Composition id="Grit" component={Main} durationInFrames={Math.round(TOTAL * FPS)} fps={FPS} width={W} height={H} />;
registerRoot(Root);
