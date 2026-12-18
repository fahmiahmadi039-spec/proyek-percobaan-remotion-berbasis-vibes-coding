# Remotion AI Studio — Android

Aplikasi Android native Kotlin/Jetpack Compose untuk BYOK API Manager, tugas multi-agent Remotion, workflow dengan dependency graph, dan streaming respons provider. Target SDK 36 (Android 16), minSdk 26, UI portrait.

## API Manager dan keamanan

- Gemini, OpenAI Responses API, OpenRouter, Groq, dan Cerebras tersedia dengan adapter API yang sesuai. Groq dan Cerebras memakai format chat-completion kompatibel OpenAI.
- API key dienkripsi AES-GCM menggunakan kunci non-exportable Android Keystore; hanya ciphertext disimpan lokal. API request berjalan dari native networking layer, bukan WebView.
- OpenRouter mendukung beberapa key dalam satu pool (paste dipisahkan koma/baris), rotasi otomatis, penghapusan slot individual, dan penyimpanan terenkripsi; nilai tersimpan tidak ditampilkan kembali.
- Katalog model OpenRouter mendukung pencarian, filter harga gratis, informasi konteks/harga, dan pemilihan model. Model berbayar tidak menjadi fallback otomatis.
- Key dapat ditempel, ditampilkan sementara sebelum disimpan, diganti, dipertahankan jika kolom edit kosong, atau dihapus.
- Host kustom harus HTTPS dan meminta persetujuan eksplisit sebelum key dikirim. Redirect HTTP tidak diikuti.
- Discovery model bersifat saran; hanya generasi nyata yang menandakan koneksi berhasil.
- Diagnostik memuat status, HTTP, latency, request ID dan penggunaan token (jika dikembalikan), tanpa key.

## Studio produksi dan preview

Panel **Preview Studio** menyediakan preset TikTok, Instagram Reels, YouTube Shorts, dan YouTube landscape/4K; dimensi, FPS, durasi dan total frame dapat diatur. Spesifikasi ikut tersimpan di task dan diberikan sebagai arahan ke agent.

Preview tanpa media adalah mockup animatif UI, bukan komposisi Remotion hasil render. Pengguna dapat memilih video lokal untuk diputar di monitor, tetapi aplikasi Android belum menjalankan Remotion renderer dan tidak membuat MP4 secara langsung.

## Workspace multi-agent

Buka tab **Agents**:

1. Pilih template **Video Remotion lengkap**, **Naskah + storyboard**, atau **Review kode Remotion**. Template mengisi brief awal yang masih dapat diedit.
2. Buat task, lalu buka **Workflow** untuk memilih agent yang aktif dan model/provider independen per agent. Pilihan provider default mengikuti setelan API Manager; model khusus dapat ditimpa per agent.
3. Dependency graph mengatur urutan. Prasyarat otomatis diikutkan saat sebuah agent dependen dipilih. Batas concurrency 1–4; **Mode memori rendah** memaksa satu agent.
4. Pilih streaming untuk melihat delta provider secara bertahap; nonaktifkan untuk generasi non-stream. Fallback hanya berjalan bila diaktifkan dan hanya menggunakan konfigurasi BYOK yang sudah tersedia; credential invalid tidak dicoba ulang.
5. Tekan **Mulai**. Task, node, output parsial dan checkpoint disimpan terenkripsi. **Jeda task** membatalkan request dan menyimpan keadaan yang dapat dilanjutkan. Agent yang sudah selesai tidak diulang saat resume; agent yang terputus melanjutkan dari output parsial.

Katalog agent: Project Planner, Task Decomposer, Script Writer, Storyboard Agent, Asset Researcher, Remotion Code Generator, Code Reviewer, Preview Inspector, Critic Agent, Revision Agent, dan Project Coordinator. Pemrosesan agent memakai Provider Gateway bersama, dengan assignment model per role.

Output agent adalah keluaran generatif, bukan bukti bahwa kode build/preview, asset discovery, atau inspeksi visual sungguhan telah dilakukan. Reviewer/inspector harus diberi artefak yang relevan; UI mengingatkan agar agent tidak mengklaim pekerjaan yang belum dilakukan.

## Streaming

- Gemini `streamGenerateContent?alt=sse` dengan `systemInstruction` dan parsing candidates/usage.
- OpenAI `POST /responses` dengan `stream:true`, parsing `response.output_text.delta`, event completion, usage dan error.
- OpenRouter, Groq dan Cerebras `POST /chat/completions` dengan `stream:true`, SSE delta, finish, usage dan error.
- OkHttp menjalankan koneksi asinkron; pengumpulan berhenti/cancel membatalkan call. Error stream mempertahankan teks parsial untuk resume.

## Build dan pasang APK

Push ke branch `main` menjalankan GitHub Actions **Android APK**. Setelah sukses, unduh artifact `remotion-ai-studio-debug-apk`, ekstrak `app-debug.apk`, lalu pasang di perangkat. Artifact tersedia selama 14 hari. Build ini belum signing untuk Google Play.

Build lokal membutuhkan JDK 17, Gradle 8.13, Android SDK Platform 36 dan Build Tools 36.0.0:

```sh
gradle --no-daemon :app:testDebugUnitTest :app:assembleDebug
```

## Batasan

- Belum diverifikasi pada TECNO Spark 50 fisik atau dengan key provider pengguna; lakukan uji instalasi serta test provider pada perangkat.
- Tidak ada built-in account/backend; seluruh biaya request ditagihkan provider kepada pemilik BYOK.
- Label free/trial bukan jaminan kuota atau ketersediaan. OpenRouter `:free` mempunyai limit/availability tersendiri; Groq free tier dan Cerebras trial/Shared Inference tunduk pada rate limit, kebijakan akun, dan perubahan provider. Periksa harga dan model sebelum menjalankan workflow. Mistral tidak ditampilkan sebagai API gratis karena free plan tidak mencakup penggunaan API menurut dokumentasi saat ini.
- Fallback mengulang agent pada provider BYOK berikutnya sesuai pengaturan; tidak ada retry key invalid. Tinjau pengaturan dan biaya provider sebelum memulai workflow.
- Untuk distribusi luas, pertimbangkan backend proxy tepercaya. Aplikasi BYOK pada perangkat tidak dapat menjamin key mustahil diambil dari perangkat yang dikompromikan.
