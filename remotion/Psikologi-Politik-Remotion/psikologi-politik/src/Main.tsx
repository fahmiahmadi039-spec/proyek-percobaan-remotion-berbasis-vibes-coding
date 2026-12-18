import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {ACTS, FPS, actDurFrames} from './script';
import {Film} from './lib';
import {Act01} from './scenes/Act01';
import {Act02} from './scenes/Act02';
import {Act03} from './scenes/Act03';
import {Act04} from './scenes/Act04';
import {Act05} from './scenes/Act05';
import {Credits} from './scenes/Credits';

export type MainProps = {
  /** true bila public/audio/vo/actNN.mp3 sudah dibuat dari SSML */
  useVoice: boolean;
  /** true bila public/audio/bed.mp3 sudah dibuat (npm run audio) */
  useMusic: boolean;
};

const SCENES = [Act01, Act02, Act03, Act04, Act05, Credits];

export const Main: React.FC<MainProps> = ({useVoice, useMusic}) => (
  <>
    {ACTS.map((a, i) => {
      const S = SCENES[i];
      return (
        <Sequence key={a.id} from={Math.round(a.start * FPS)} durationInFrames={actDurFrames(a)} name={a.title}>
          <Film lb={a.id === 'credits' ? 70 : 110}>
            <S />
          </Film>
          {useVoice && a.lines.length > 0 && <Audio src={staticFile(`audio/vo/${a.id}.mp3`)} startFrom={0} />}
        </Sequence>
      );
    })}
    {useMusic && <Audio src={staticFile('audio/bed.mp3')} />}
  </>
);
