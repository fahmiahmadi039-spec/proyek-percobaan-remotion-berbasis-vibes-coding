// Membuat ssml/actNN.ssml dari src/script.ts. Jalankan: npm run ssml
import {writeFileSync, mkdirSync} from 'node:fs';
import {ACTS} from '../src/script';

mkdirSync('ssml', {recursive: true});
for (const a of ACTS) {
  if (!a.lines.length) continue;
  const body = a.lines
    .map((l) => `${l.t}${l.b ? `\n<break time="${l.b}ms"/>` : ''}`)
    .join('\n\n');
  // rate 92% = kecepatan target ~0.92; sesuaikan setelah uji TTS.
  const xml = `<speak xml:lang="id-ID">\n<prosody rate="92%">\n${body}\n</prosody>\n</speak>\n`;
  writeFileSync(`ssml/${a.id}.ssml`, xml);
  console.log('ssml/' + a.id + '.ssml');
}
