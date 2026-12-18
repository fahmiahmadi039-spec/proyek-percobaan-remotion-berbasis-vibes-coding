/**
 * Membuat SSML (penanda suara) dari naskah di src/story.ts.
 * Keluaran: ssml/sNN.ssml, ssml/range-full.ssml, ssml/range.srt, ssml/cues.json
 * Setiap potongan kalimat dimulai tepat pada waktu kemunculan subtitle (jeda <break> dihitung otomatis),
 * laju bicara (<prosody rate>) disesuaikan agar muat pada jendelanya (asumsi ±15 karakter/detik pada laju normal).
 */
import {mkdirSync, writeFileSync} from 'node:fs';
import {SCENES_META} from '../src/story';
import {chunkify, fit} from '../src/lib/text';

const NATURAL_CPS = 15;
const LANG = 'id-ID';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const EN: [RegExp, string][] = [
  [/(transfer of learning)/gi, 'en-US'],
  [/(\brange\b)/gi, 'en-US'],
];
const mark = (s: string) => {
  let t = esc(s);
  t = t.replace(/(Tiger Woods|Roger Federer|David Epstein)/g, '<emphasis level="moderate">$1</emphasis>');
  for (const [re, lang] of EN) t = t.replace(re, `<lang xml:lang="${lang}">$1</lang>`);
  return t;
};
const breakTag = (sec: number) => {
  let ms = Math.round(sec * 1000);
  let out = '';
  while (ms > 0) {
    const m = Math.min(ms, 4900);
    out += `<break time="${m}ms"/>`;
    ms -= m;
  }
  return out;
};
const ts = (t: number) => {
  const ms = Math.round(t * 1000);
  const p = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

mkdirSync('ssml', {recursive: true});
const head = `<?xml version="1.0" encoding="UTF-8"?>\n<speak version="1.1" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${LANG}">\n`;
let full = head + '  <voice xml:lang="id-ID">\n';
let srt = '';
const cuesJson: unknown[] = [];
let n = 0;
let cursor = 0; // waktu global yang sudah "dibicarakan"
for (const s of SCENES_META) {
  if (!s.narr.length) continue;
  const cues = fit(chunkify(s.narr), s.win[0], s.win[1]);
  let body = '';
  let local = 0; // waktu lokal (relatif awal scene)
  let fullBody = '';
  // kelompokkan potongan subtitle menjadi kalimat utuh agar intonasi alami (SRT tetap per potongan)
  const sents: {t0: number; t1: number; text: string}[] = [];
  let acc: typeof cues = [];
  cues.forEach((c, i) => {
    acc.push(c);
    srt += `${++n}\n${ts(s.start + c.t0)} --> ${ts(s.start + c.t1)}\n${c.text}\n\n`;
    cuesJson.push({id: `${s.id}_c${String(i + 1).padStart(2, '0')}`, scene: s.id, start: +(s.start + c.t0).toFixed(2), end: +(s.start + c.t1).toFixed(2), text: c.text});
    if (/[.!?]["”]?$/.test(c.text) || i === cues.length - 1) {
      sents.push({t0: acc[0].t0, t1: c.t1, text: acc.map((x) => x.text).join(' ')});
      acc = [];
    }
  });
  sents.forEach((c, i) => {
    const natural = c.text.length / NATURAL_CPS;
    const win = c.t1 - c.t0;
    const rate = Math.max(80, Math.min(125, Math.round((natural / win) * 100)));
    const id = `${s.id}_${String(i + 1).padStart(2, '0')}`;
    body += `    ${breakTag(Math.max(0, c.t0 - local))}<mark name="${id}"/>\n    <prosody rate="${rate}%">${mark(c.text)}</prosody>\n`;
    local = c.t0 + Math.min(win, natural / (rate / 100));
    const g0 = s.start + c.t0;
    fullBody += `    ${breakTag(Math.max(0, g0 - cursor))}<mark name="${id}"/>\n    <prosody rate="${rate}%">${mark(c.text)}</prosody>\n`;
    cursor = g0 + Math.min(win, natural / (rate / 100));
  });
  writeFileSync(`ssml/${s.id}.ssml`, `${head}  <voice xml:lang="id-ID">\n    <!-- ${s.id} · ${s.title} · mulai ${s.start}s, durasi ${s.dur}s. Jeda awal dihitung relatif terhadap awal scene. -->\n${body}  </voice>\n</speak>\n`);
  full += `    <!-- ${s.id} · ${s.title} (${s.start}s) -->\n${fullBody}`;
}
full += '  </voice>\n</speak>\n';
writeFileSync('ssml/range-full.ssml', full);
writeFileSync('ssml/range.srt', srt);
writeFileSync('ssml/cues.json', JSON.stringify(cuesJson, null, 1));
console.log('SSML:', n, 'potongan,', SCENES_META.filter((s) => s.narr.length).length, 'scene');
