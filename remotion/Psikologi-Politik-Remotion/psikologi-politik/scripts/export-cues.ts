// Mengekspor waktu cue global (detik) untuk generator audio. Jalankan: npm run cues
import {writeFileSync, mkdirSync} from 'node:fs';
import {ACTS, cuesOf} from '../src/script';

const out = ACTS.map((a) => ({
  id: a.id,
  start: a.start,
  end: a.end,
  cues: cuesOf(a).map((c) => ({...c, gStart: a.start + c.start, gEnd: a.start + c.end})),
}));
mkdirSync('public', {recursive: true});
writeFileSync('public/cues.json', JSON.stringify(out, null, 2));
console.log('public/cues.json');
