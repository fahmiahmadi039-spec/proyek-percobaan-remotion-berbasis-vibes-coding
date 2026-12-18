/**
 * RANGE — naskah & jadwal narasi (adaptasi edukatif dari storyboard, tanpa mengubah kalimat).
 * Jendela waktu win=[t0,t1] bersifat LOKAL terhadap awal scene (detik).
 */
export type StoryScene = {
  id: string;
  title: string;
  start: number; // detik global
  dur: number; // detik
  narr: string[];
  win: [number, number];
};

export const SCENES_META: StoryScene[] = [
  {
    id: 's01',
    title: 'The Specialization Paradox',
    start: 0,
    dur: 25,
    narr: [
      'Mengapa sejak kecil kita selalu didorong untuk memilih satu bidang, kemudian terus mengasahnya sampai menjadi ahli?',
      'Bukankah semakin banyak pengalaman yang kita miliki, semakin banyak pula kemampuan yang bisa kita gunakan?',
      'Namun, dunia justru sering mengajarkan sebaliknya: fokus pada satu hal, abaikan yang lain.',
      'Pertanyaannya, apakah menjadi ahli dalam satu bidang selalu menjadi cara terbaik untuk menghadapi dunia?',
    ],
    win: [3.2, 24.6],
  },
  {
    id: 's02',
    title: 'Two Different Paths',
    start: 25,
    dur: 23,
    narr: [
      'David Epstein membahas pertanyaan ini melalui dua perjalanan yang menarik.',
      'Tiger Woods dikenal mulai menekuni golf sejak sangat muda.',
      'Sementara Roger Federer menjalani masa eksplorasi dengan mencoba berbagai olahraga sebelum akhirnya berfokus pada tenis.',
      'Keduanya mencapai tingkat keahlian yang luar biasa.',
      'Namun, perjalanan mereka memperlihatkan satu hal: tidak semua orang harus mengikuti jalur perkembangan yang sama untuk mencapai keunggulan.',
    ],
    win: [0.8, 22.4],
  },
  {
    id: 's03',
    title: 'Why Breadth Matters',
    start: 48,
    dur: 26,
    narr: [
      'Lalu, mengapa pengalaman yang beragam bisa menjadi keunggulan?',
      'Karena pengetahuan tidak selalu bekerja secara terpisah.',
      'Bayangkan seorang arsitek yang juga memahami psikologi manusia.',
      'Ia bukan hanya memikirkan bentuk bangunan, tetapi juga bagaimana manusia merasa dan berinteraksi di dalamnya.',
      'Pengetahuan dari bidang lain bisa memberikan sudut pandang baru terhadap masalah yang sama.',
      'Inilah salah satu kekuatan seorang generalis: kemampuan menghubungkan berbagai pengetahuan.',
    ],
    win: [0.8, 25.2],
  },
  {
    id: 's04',
    title: 'Kind Learning Environments',
    start: 74,
    dur: 24,
    narr: [
      'Tetapi, ada alasan mengapa spesialisasi tetap sangat efektif dalam beberapa bidang.',
      'Epstein menjelaskan tentang lingkungan belajar yang memiliki aturan relatif stabil.',
      'Misalnya, permainan catur.',
      'Aturannya jelas. Kita bisa mengamati hasil sebuah langkah, mengenali kesalahan, lalu memperbaikinya.',
      'Dalam kondisi seperti ini, latihan berulang dan spesialisasi dapat menghasilkan kemajuan yang sangat besar.',
    ],
    win: [0.8, 23.4],
  },
  {
    id: 's05',
    title: 'Wicked Learning Environments',
    start: 98,
    dur: 27,
    narr: [
      'Namun, tidak semua persoalan memiliki aturan seperti permainan catur.',
      'Dalam dunia nyata, masalah sering berubah sebelum kita benar-benar memahami penyebabnya.',
      'Sebuah strategi yang berhasil hari ini belum tentu berhasil besok.',
      'Umpan balik bisa terlambat, informasi tidak lengkap, dan hubungan antarpermasalahan jauh lebih rumit.',
      'Dalam lingkungan seperti inilah, pengalaman yang luas dan kemampuan beradaptasi menjadi semakin penting.',
    ],
    win: [0.8, 26.2],
  },
  {
    id: 's06',
    title: 'The Power of Transfer',
    start: 125,
    dur: 25,
    narr: [
      'Bayangkan seseorang yang menghadapi masalah baru.',
      'Orang yang hanya mengandalkan satu pengalaman mungkin mencoba menyelesaikannya dengan cara yang sama seperti sebelumnya.',
      'Namun seseorang dengan pengalaman lintas bidang memiliki lebih banyak kemungkinan untuk dipertimbangkan.',
      'Ia bisa mengambil prinsip dari satu bidang dan menerapkannya pada persoalan lain.',
      'Kemampuan ini disebut transfer of learning.',
      'Bukan sekadar mengumpulkan pengetahuan, tetapi mengetahui bagaimana menggunakannya dalam situasi yang berbeda.',
    ],
    win: [0.8, 24.2],
  },
  {
    id: 's07',
    title: 'The Counterargument',
    start: 150,
    dur: 15,
    narr: [
      'Tentu saja, ini bukan berarti generalis selalu lebih unggul.',
      'Dunia tetap membutuhkan spesialis yang memiliki kedalaman pengetahuan dan kemampuan teknis.',
      'Namun, spesialisasi tanpa kemampuan melihat gambaran yang lebih luas juga memiliki keterbatasan.',
      'Keduanya memiliki peran yang berbeda.',
    ],
    win: [0.5, 14.4],
  },
  {
    id: 's08',
    title: 'Final Reflection',
    start: 165,
    dur: 19,
    narr: [
      'Mungkin keunggulan terbesar bukan terletak pada seberapa banyak hal yang kita ketahui.',
      'Melainkan pada kemampuan memahami hubungan di antara hal-hal tersebut.',
      'Sebab, ketika dunia terus berubah, bukan hanya pengetahuan yang kita butuhkan.',
      'Kita juga membutuhkan kemampuan untuk melihat masalah dari sudut pandang yang berbeda.',
      'Itulah mengapa memiliki range bisa menjadi keunggulan.',
    ],
    win: [0.5, 16.9],
  },
  {
    id: 's09',
    title: 'Referensi',
    start: 184,
    dur: 6,
    narr: [],
    win: [0, 0],
  },
];

export const TOTAL_SECONDS = 190;

export const REF = {
  a: 'David Epstein (2019)',
  t: 'Range: Why Generalists Triumph in a Specialized World',
  d: 'Riverhead Books (AS) · Macmillan (Inggris)',
};
export const CONCEPTS = [
  'Early specialization vs. broad exploration',
  'Sampling period',
  'Kind learning environments',
  'Wicked learning environments',
  'Transfer of learning',
  'Interdisciplinary thinking',
];
