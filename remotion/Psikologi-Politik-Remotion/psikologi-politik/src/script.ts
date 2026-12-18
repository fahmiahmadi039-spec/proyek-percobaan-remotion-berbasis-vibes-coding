// Sumber tunggal naskah narasi, durasi act, dan cue waktu.
// Dipakai oleh: subtitle, animasi scene, generator SSML, dan generator audio.

export type Line = {t: string; b: number}; // teks, jeda (ms) setelah kalimat
export type Act = {
  id: string;
  title: string;
  start: number; // detik global
  end: number;
  lead: number; // detik hening sebelum narasi mulai
  tail: number; // detik sisa di akhir act setelah narasi selesai
  lines: Line[];
  /** Opsional: durasi ucap (detik) per kalimat hasil ukur TTS. Bila diisi, estimasi diganti. */
  durations?: number[];
};

export const FPS = 30;
export const TOTAL_SEC = 150;

export const ACTS: Act[] = [
  {
    id: 'act01',
    title: 'DIFFERENT REALITIES',
    start: 0,
    end: 22,
    lead: 0.4, // suara terdengar sebelum gambar muncul (gambar mulai ~1.6 dtk)
    tail: 1.2,
    lines: [
      {t: 'Bayangkan dua orang melihat pemimpin yang sama.', b: 400},
      {t: 'Orang pertama menganggapnya sebagai penyelamat.', b: 300},
      {t: 'Orang kedua melihatnya sebagai ancaman.', b: 500},
      {t: 'Peristiwanya sama. Informasinya mungkin sama.', b: 350},
      {t: 'Tetapi mengapa kesimpulan mereka begitu berbeda?', b: 500},
      {t: 'Mungkin, jawabannya bukan hanya tentang politik.', b: 350},
      {t: 'Melainkan tentang bagaimana pikiran manusia menafsirkan dunia.', b: 0},
    ],
  },
  {
    id: 'act02',
    title: 'THE POWER OF IDENTITY',
    start: 22,
    end: 54,
    lead: 0.6,
    tail: 1.6,
    lines: [
      {t: 'Dalam psikologi politik, pilihan seseorang tidak selalu dibentuk oleh program atau kepentingan pribadi.', b: 350},
      {t: 'Identitas kelompok juga ikut berpengaruh.', b: 450},
      {t: 'Social Identity Theory menjelaskan bahwa kelompok yang kita ikuti dapat menjadi bagian dari cara kita mendefinisikan diri.', b: 450},
      {t: 'Dari sana, muncul batas antara kita dan mereka.', b: 450},
      {t: 'Ketika identitas terlalu melekat, kritik terhadap kelompok sendiri bisa terasa seperti serangan pribadi.', b: 350},
      {t: 'Saat itu, perbedaan pendapat mudah berubah menjadi pertentangan identitas.', b: 0},
    ],
  },
  {
    id: 'act03',
    title: 'EMOTIONS AND PERCEPTION',
    start: 54,
    end: 88,
    lead: 0.8,
    tail: 1.6,
    lines: [
      {t: 'Emosi juga ikut membentuk penilaian.', b: 350},
      {t: 'Ketakutan membuat ancaman terasa lebih dekat.', b: 300},
      {t: 'Harapan membuat perubahan terasa mungkin.', b: 300},
      {t: 'Kemarahan dapat mengubah cara kita menilai peristiwa.', b: 450},
      {t: 'Emosi bukan berarti kita kehilangan akal.', b: 350},
      {t: 'Namun, emosi dapat memengaruhi informasi mana yang lebih kita perhatikan.', b: 400},
      {t: 'Dalam kondisi tertentu, kita tidak hanya menilai apa yang dikatakan, tetapi juga siapa yang mengatakannya dan kelompok mana yang diwakilinya.', b: 0},
    ],
  },
  {
    id: 'act04',
    title: 'THE TRAP OF BELIEF',
    start: 88,
    end: 118,
    lead: 0.6,
    tail: 1.4,
    lines: [
      {t: 'Di sinilah motivated reasoning berperan.', b: 450},
      {t: 'Kita terkadang memproses informasi dengan cara yang cenderung mempertahankan keyakinan sebelumnya.', b: 400},
      {t: 'Informasi yang sejalan terasa meyakinkan.', b: 300},
      {t: 'Yang berlawanan diperiksa lebih keras.', b: 600},
      {t: 'Ironisnya, kita bisa merasa sedang mencari kebenaran...', b: 650},
      {t: 'Padahal sedang mencari pembenaran.', b: 550},
      {t: 'Karena itu, jangan berhenti pada satu potongan berita.', b: 350},
      {t: 'Periksa sumber, konteks, dan bukti yang mendukung maupun menyangkalnya.', b: 0},
    ],
  },
  {
    id: 'act05',
    title: 'FINAL REFLECTION',
    start: 118,
    end: 147,
    lead: 0.8,
    tail: 1.6,
    lines: [
      {t: 'Ini bukan berarti semua orang mudah dimanipulasi atau semua keputusan politik tidak rasional.', b: 400},
      {t: 'Justru, memahami bias memberi kita kesempatan untuk berhenti sejenak dan berpikir ulang.', b: 450},
      {t: 'Sebelum bertanya siapa yang memengaruhi masyarakat, tanyakan juga pada diri sendiri.', b: 400},
      {t: 'Mengapa aku mempercayai ini?', b: 350},
      {t: 'Karena buktinya kuat, atau karena sesuai dengan keyakinanku?', b: 500},
      {t: 'Kedewasaan politik bukan tentang selalu merasa benar.', b: 400},
      {t: 'Melainkan berani menguji keyakinan sendiri.', b: 500},
      {t: 'Sebab, masyarakat yang sehat membutuhkan warga yang mampu berbeda pendapat tanpa berhenti berpikir jernih.', b: 0},
    ],
  },
  {
    id: 'credits',
    title: 'END CREDITS',
    start: 147,
    end: 150,
    lead: 0,
    tail: 0,
    lines: [],
  },
];

export type Cue = {i: number; start: number; end: number; text: string}; // detik LOKAL act

const CPS = 0.08; // detik per karakter pada ~0.92x kecepatan normal (estimasi sebelum uji TTS)

export const cuesOf = (a: Act): Cue[] => {
  const dur = a.end - a.start;
  const speech = a.lines.map((l, i) => a.durations?.[i] ?? l.t.length * CPS);
  const raw = a.lines.reduce((s, l, i) => s + speech[i] + l.b / 1000, 0);
  const avail = dur - a.lead - a.tail;
  const k = a.durations ? 1 : avail / raw;
  let cur = a.lead;
  return a.lines.map((l, i) => {
    const start = cur;
    const end = start + speech[i] * k;
    cur = end + (l.b / 1000) * k;
    return {i, start, end, text: l.t};
  });
};

export const actDurFrames = (a: Act) => Math.round((a.end - a.start) * FPS);
