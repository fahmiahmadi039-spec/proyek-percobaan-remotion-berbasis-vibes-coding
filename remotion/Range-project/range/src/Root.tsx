import React from 'react';
import {AbsoluteFill, Composition, Sequence, useCurrentFrame} from 'remotion';
import {FPS, FxCtx, Film, H, SceneCtx, TransDef, W, vnoise} from './lib/core';
import {SCENES_META, TOTAL_SECONDS} from './story';
import {Scene01, Scene02, Scene03, Scene04, Scene05, Scene06, Scene07, Scene08, Scene09} from './scenes/R';

/** Transisi MASUK tiap scene; tidak ada yang berulang berurutan. */
const TIN: (TransDef | undefined)[] = [
  undefined,
  {type: 'whip', dur: 0.7},
  {type: 'lightwipe', dur: 1.0},
  {type: 'iris', dur: 1.0, ox: 540, oy: 860},
  {type: 'glitch', dur: 0.7},
  {type: 'dip', dur: 1.0},
  {type: 'flash', dur: 0.35},
  {type: 'dissolve', dur: 1.2},
  {type: 'dip', dur: 1.0},
];
const COMPS = [Scene01, Scene02, Scene03, Scene04, Scene05, Scene06, Scene07, Scene08, Scene09];

export const TOTAL_FRAMES = TOTAL_SECONDS * FPS;

export const Main: React.FC<{q?: number}> = ({q = 2}) => {
  const f = useCurrentFrame();
  const wx = vnoise(f * 0.33, 1) * 1.4;
  const wy = vnoise(f * 0.29, 2) * 1.4;
  return (
    <FxCtx.Provider value={q}>
      <AbsoluteFill style={{background: '#000'}}>
        <div style={{position: 'absolute', inset: 0, transform: `translate(${wx}px, ${wy}px) scale(1.004)`}}>
          {SCENES_META.map((s, i) => {
            const C = COMPS[i];
            const tin = TIN[i];
            const tout = TIN[i + 1];
            const tail = tout ? Math.round(tout.dur * FPS) : 0;
            return (
              <Sequence key={s.id} from={Math.round(s.start * FPS)} durationInFrames={Math.round(s.dur * FPS) + tail}>
                <SceneCtx.Provider value={{dur: s.dur, tin, tout}}>
                  <C />
                </SceneCtx.Provider>
              </Sequence>
            );
          })}
        </div>
        <Film />
      </AbsoluteFill>
    </FxCtx.Provider>
  );
};

export const Root: React.FC = () => <Composition id="Range" component={Main} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} defaultProps={{q: 2}} />;
