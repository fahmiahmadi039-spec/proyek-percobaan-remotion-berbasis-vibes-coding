# Aziz & Jessica — Cinta yang Berhadapan dengan Keyakinan

Dokumenter psikologis sinematik 04:00, 1080×1920, 30 fps, 12 adegan.
TypeScript + React (Remotion) dengan pemutar HTML5 mandiri. **Tidak perlu render MP4.**

## Cara pakai
- `npm install`
- `npm run web` → membangun `dist/index.html` (satu file, buka langsung di browser)
- `npm run studio` → Remotion Studio (composition `AzizJessica`, 7200 frame)
- `npm run check` → tsc + cek kecepatan baca subtitle per adegan
- `npm run render` → opsional, jika suatu saat ingin MP4

Pemutar: chip adegan, pilihan efek (ringan/sedang/penuh), tombol suara.
Skor musik disintesis di browser (10–60 dtk di latar belakang). Frame diam: `#still=<frame>`.

## Struktur
- `src/story.ts` — metadata adegan, narasi, dialog, referensi
- `src/lib/core.tsx` — easing/noise, CameraRig + Layer (parallax, rack focus, handheld), Stage (transisi, color grade, filter SVG), Film (grain, goresan, letterbox)
- `src/lib/fx.tsx` — debu, bokeh, kabut, god rays, flare anamorfik, light leak, hujan kaca
- `src/lib/people.tsx`, `art.tsx`, `text.tsx` — karakter SVG, latar, subtitle/kutipan/tulisan tangan
- `src/scenes/A–D.tsx` — adegan 1–12
- `src/audio.ts` — skor sintetis (piano, pad, detak jantung, hujan, jangkrik, dll.)

## Catatan
- Gaya visual: ilustrasi vektor bergaya, bukan fotorealistik.
- Semua animasi deterministik per frame.
- Subtitle adegan 6, 9, 11 padat (>22 karakter/detik); teks storyboard dipertahankan.
