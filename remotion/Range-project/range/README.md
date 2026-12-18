# RANGE — Mengapa Orang yang Menguasai Banyak Hal Bisa Lebih Unggul?

Dokumenter intelektual sinematik (adaptasi edukatif buku *Range* karya David Epstein, 2019).
9 scene, 03:10, 1080×1920, 30 fps. TypeScript + React (Remotion) dengan pemutar HTML5 mandiri.

## Perintah
- `npm install`
- `npm run studio` — Remotion Studio (composition `Range`, 5700 frame)
- `npm run web` — bangun `dist/index.html` (pemutar mandiri; musik disintesis di browser)
- `npm run check` — tsc + kecepatan baca subtitle per scene
- `npm run ssml` — buat ulang `ssml/` dari `src/story.ts`
- `bash scripts/render-parts.sh` — render MP4 per scene lalu gabung (`out/video-silent.mp4`)

## Struktur
- `src/story.ts` — naskah, jadwal narasi, referensi (sumber tunggal untuk subtitle dan SSML)
- `src/scenes/R.tsx` — scene 1–9; `src/scenes/kit.tsx` — lorong, papan catur 3D, jaringan simpul, garis tergambar
- `src/lib/*` — kamera 2.5D (CameraRig/Layer, rack focus, handheld), Stage (transisi, color grade, filter lensa), efek (debu, bokeh, kabut, god rays, flare), teks
- `src/audio.ts` — skor sintetis (tanpa hak cipta)
- `ssml/` — penanda suara: `sNN.ssml` per scene, `range-full.ssml` (seluruh video), `range.srt`, `cues.json`

## SSML
Setiap kalimat diberi `<mark>` dan `<break>` agar mulai pada waktu subtitle muncul, dengan `<prosody rate>` agar muat di jendelanya
(asumsi 15 karakter/detik pada laju normal; dibatasi 80–125%). Istilah Inggris memakai `<lang xml:lang="en-US">`, nama tokoh diberi `<emphasis>`.
Uji pada mesin TTS pilihan (Azure, Google, Polly) karena dukungan tag berbeda-beda; sesuaikan `NATURAL_CPS` di `scripts/make-ssml.ts` dengan suara yang dipakai.
