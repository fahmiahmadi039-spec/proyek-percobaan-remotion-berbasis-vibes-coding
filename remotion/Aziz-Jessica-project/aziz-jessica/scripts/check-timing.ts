import {SCENES_META, DIALOG, CLOSING} from '../src/story';
import {chunkify, cps} from '../src/lib/text';

let total = 0;
for (const s of SCENES_META) {
  total += s.dur;
  const chunks = chunkify(s.narr);
  const rate = chunks.length ? cps(chunks, s.win[0], s.win[1]) : 0;
  const flag = rate > 20 ? '  ⚠ padat' : rate > 17 ? '  · cukup cepat' : '';
  console.log(`${s.id}  ${String(s.dur).padStart(2)}s  potongan=${String(chunks.length).padStart(2)}  ${rate.toFixed(1)} char/dtk${flag}`);
}
console.log('total durasi:', total, 'detik =', total * 30, 'frame');
const d = [DIALOG.jessica, DIALOG.aziz, DIALOG.narr].join(' ');
console.log('s09 dialog+narasi', d.length, 'char / 18.6 dtk =', (d.length / 18.6).toFixed(1), 'char/dtk');
console.log('penutup', CLOSING.length, 'char');
