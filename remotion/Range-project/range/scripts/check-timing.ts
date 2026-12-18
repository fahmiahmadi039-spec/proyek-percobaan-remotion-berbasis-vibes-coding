import {SCENES_META, TOTAL_SECONDS} from '../src/story';
import {chunkify, cps} from '../src/lib/text';

let total = 0;
for (const s of SCENES_META) {
  total += s.dur;
  const chunks = chunkify(s.narr);
  const rate = chunks.length ? cps(chunks, s.win[0], s.win[1]) : 0;
  const flag = rate > 20 ? '  ⚠ padat' : rate > 17 ? '  · cukup cepat' : '';
  console.log(`${s.id}  ${String(s.dur).padStart(2)}s  potongan=${String(chunks.length).padStart(2)}  ${rate.toFixed(1)} char/dtk${flag}`);
}
console.log('total durasi:', total, 'detik =', total * 30, 'frame (target', TOTAL_SECONDS, ')');
