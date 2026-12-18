# Psikologi Politik: Siapa yang Sebenarnya Mengendalikan Pikiranmu?

Remotion 4 + TypeScript, 1080×1920, 30 fps, 02:30 (4500 frame). Gaya: cinematic psychological documentary.

## Jalankan
```
npm install
npm run studio        # pratinjau
npm run typecheck
npm run still -- out/cek.png --frame=1500
npm run render        # opsional: out/psikologi-politik.mp4
```
Jika Chrome bawaan Remotion bermasalah, pakai `--browser-executable=<chrome-headless-shell>`.

## Struktur
- `src/script.ts` — sumber tunggal: durasi act, kalimat narasi, jeda, dan cue waktu subtitle/animasi.
- `src/lib.tsx` — konstanta warna, kamera & parallax `Layer`, `Person`, `Subs`, `BigText`, `Film` (vignette, grain, letterbox), transisi.
- `src/Face.tsx` — wajah frontal dengan ekspresi (takut/harapan/marah) dan cahaya berarah.
- `src/scenes/Act01..05.tsx`, `Credits.tsx` — satu komponen per act.
- `ssml/act01..05.ssml` — SSML siap kirim ke TTS (dibuat dari script.ts: `npm run ssml`).
- `public/audio/bed.mp3` — musik latar & efek sintetis (`npm run audio`).

## Alur suara
1. Buat VO per act dari `ssml/actNN.ssml` (suara id-ID dalam, tenang; rate 92% sudah di SSML). Simpan sebagai `public/audio/vo/act01.mp3` … `act05.mp3`.
2. Ukur durasi tiap kalimat, isi `durations: [..]` pada act di `src/script.ts` agar subtitle, visual, dan SFX presisi. Lalu `npm run audio`.
3. Di `src/Root.tsx` ubah `defaultProps` menjadi `{useVoice: true, useMusic: true}`.
Tanpa VO, subtitle memakai estimasi 0,08 detik/karakter yang diskalakan ke durasi act.

## Cue penting (otomatis mengikuti script.ts)
- Act 01: suara mulai 0,4 dtk, gambar muncul 1,6 dtk; bass impact + guncangan pada kata "ancaman".
- Act 02: kelompok terpisah pada "Dari sana, muncul batas…"; titik "kamu" jadi match cut ke wajah Act 03.
- Act 03: cahaya wajah mengikuti kata ketakutan / harapan / kemarahan; detak jantung halus.
- Act 04: gerak melambat dari "kebenaran" sampai "Padahal"; impact setelah "pembenaran"; teks SEEKING TRUTH? → OR SEEKING CONFIRMATION?
- Act 05: kamera menjauh, kerumunan memudar; lampu kota berdenyut pada "menguji keyakinan sendiri".
