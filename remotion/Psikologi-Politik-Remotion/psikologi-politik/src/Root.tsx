import React from 'react';
import {Composition} from 'remotion';
import {Main, MainProps} from './Main';
import {FPS, TOTAL_SEC} from './script';

export const Root: React.FC = () => (
  <Composition
    id="PsikologiPolitik"
    component={Main}
    durationInFrames={TOTAL_SEC * FPS}
    fps={FPS}
    width={1080}
    height={1920}
    defaultProps={{useVoice: false, useMusic: false} satisfies MainProps}
  />
);
