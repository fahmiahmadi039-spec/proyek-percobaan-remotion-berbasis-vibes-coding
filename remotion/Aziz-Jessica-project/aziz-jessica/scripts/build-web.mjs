// Membundel pemutar HTML5 mandiri (satu berkas) ke dist/index.html — tanpa render MP4.
import {build} from 'esbuild';
import {mkdirSync, readFileSync, writeFileSync, rmSync} from 'node:fs';

rmSync('dist', {recursive: true, force: true});
mkdirSync('dist', {recursive: true});
await build({
  entryPoints: ['src/web/main.tsx'],
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2020',
  outdir: 'dist',
  jsx: 'automatic',
  define: {'process.env.NODE_ENV': '"production"'},
  loader: {'.woff2': 'dataurl', '.woff': 'dataurl'},
  logLevel: 'error',
});
const js = readFileSync('dist/main.js', 'utf8').replace(/<\/script/g, '<\\/script');
let css = '';
try {
  css = readFileSync('dist/main.css', 'utf8');
} catch {}
const html = `<!doctype html>
<html lang="id"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>Aziz &amp; Jessica — Cinta yang Berhadapan dengan Keyakinan</title>
<style>${css}</style></head>
<body><div id="root"></div><script>${js}</script></body></html>`;
writeFileSync('dist/index.html', html);
rmSync('dist/main.js');
try {
  rmSync('dist/main.css');
} catch {}
console.log('dist/index.html', (html.length / 1024 / 1024).toFixed(2), 'MB');
