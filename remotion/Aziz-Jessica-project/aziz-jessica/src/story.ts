/**
 * Naskah & jadwal narasi, diambil apa adanya dari storyboard.
 * Jendela waktu [t0,t1] bersifat LOKAL terhadap awal scene (detik).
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
    title: 'The Hook',
    start: 0,
    dur: 25,
    narr: [
      'Bagaimana jika seseorang yang dahulu dikenal sangat alim, suatu hari jatuh cinta kepada seseorang dengan keyakinan berbeda?',
      'Dan bagaimana jika konflik terbesarnya bukan hanya tentang hubungan mereka, tetapi juga tentang dirinya sendiri?',
    ],
    win: [10.0, 24.6],
  },
  {
    id: 's02',
    title: 'Siapa Sebenarnya Aziz?',
    start: 25,
    dur: 22,
    narr: [
      'Namanya Aziz. Ia tumbuh dalam keluarga yang religius. Sejak muda, ia dikenal sebagai seseorang yang alim dan dekat dengan kehidupan keagamaan.',
      'Namun, waktu mengubah banyak hal. Ketika dewasa, ia tidak lagi terlalu aktif menjalankan praktik keagamaan seperti dahulu. Keyakinannya tidak serta-merta hilang, tetapi kehidupannya mengalami perubahan.',
    ],
    win: [0.8, 21.4],
  },
  {
    id: 's03',
    title: 'Pertemuan dengan Jessica',
    start: 47,
    dur: 21,
    narr: [
      'Di tengah kehidupannya, Aziz bertemu Jessica. Awalnya mereka hanya saling mengenal. Namun, percakapan demi percakapan membuat keduanya semakin dekat.',
      'Mereka memiliki kesamaan dalam banyak hal. Tetapi ada satu perbedaan yang sejak awal sebenarnya sudah mereka ketahui: agama yang mereka anut.',
    ],
    win: [0.8, 20.4],
  },
  {
    id: 's04',
    title: 'Ketika Realitas Mulai Datang',
    start: 68,
    dur: 22,
    narr: [
      'Pada awalnya, perbedaan itu tidak terlalu terasa. Mereka saling menghormati dan menikmati hubungan yang sedang dijalani.',
      'Namun, semakin serius hubungan mereka, semakin banyak pertanyaan yang muncul.',
      'Bagaimana dengan pernikahan? Bagaimana keluarga akan menerima? Bagaimana pendidikan agama anak mereka kelak? Dan apakah keduanya bisa menjalani kehidupan bersama tanpa mengorbankan prinsip yang penting bagi masing-masing?',
    ],
    win: [0.6, 21.6],
  },
  {
    id: 's05',
    title: 'Keterikatan Emosional',
    start: 90,
    dur: 20,
    narr: [
      'Mengapa Aziz tetap bertahan?',
      'Salah satu penjelasannya adalah emotional attachment atau keterikatan emosional.',
      'Ketika seseorang menjadi bagian penting dalam kehidupan kita, kehilangan dirinya bukan sekadar kehilangan pasangan. Ada rutinitas, kebiasaan, kenangan, dan masa depan yang pernah kita bayangkan bersama.',
      'Itulah sebabnya, melepaskan hubungan tidak selalu mudah.',
    ],
    win: [0.6, 19.6],
  },
  {
    id: 's06',
    title: 'Konflik di Dalam Diri',
    start: 110,
    dur: 23,
    narr: [
      'Namun, persoalan Aziz sebenarnya lebih dalam.',
      'Ia pernah menjalani kehidupan dengan nilai keagamaan yang kuat. Sekarang kehidupannya berbeda. Hubungannya dengan Jessica membuatnya semakin harus memikirkan kembali apa yang sebenarnya ia yakini.',
      'Dalam psikologi, terdapat konsep cognitive dissonance. Ini adalah ketidaknyamanan ketika nilai, pikiran, dan tindakan seseorang terasa saling bertentangan.',
      'Aziz tidak hanya sedang menghadapi perbedaan dengan Jessica. Ia juga sedang mencoba memahami dirinya sendiri.',
    ],
    win: [0.5, 22.6],
  },
  {
    id: 's07',
    title: 'Terjebak dalam Masa Lalu',
    start: 133,
    dur: 21,
    narr: [
      'Ada alasan lain mengapa seseorang sulit melepaskan hubungan.',
      'Waktu, tenaga, perhatian, dan berbagai pengorbanan sudah diberikan.',
      'Hal ini memiliki kaitan dengan sunk cost effect. Seseorang bisa terus mempertahankan sesuatu karena merasa sudah terlalu banyak berinvestasi di dalamnya.',
      'Padahal, banyaknya pengorbanan di masa lalu tidak otomatis menjamin bahwa masa depan akan berjalan baik.',
    ],
    win: [0.5, 20.6],
  },
  {
    id: 's08',
    title: 'Masa Depan yang Belum Pasti',
    start: 154,
    dur: 20,
    narr: [
      'Namun, hubungan tidak hanya dibangun dari perasaan.',
      'Ada keputusan besar yang membutuhkan kesepakatan. Saling menghormati memang penting, tetapi tidak otomatis menyelesaikan setiap persoalan.',
      'Keduanya harus berani membicarakan hal-hal yang mungkin selama ini mereka hindari.',
    ],
    win: [0.8, 19.4],
  },
  {
    id: 's09',
    title: 'Percakapan yang Mengubah Segalanya',
    start: 174,
    dur: 20,
    narr: [],
    win: [0.6, 19.6],
  },
  {
    id: 's10',
    title: 'Perjalanan Memahami Diri',
    start: 194,
    dur: 18,
    narr: [
      'Perjalanan Aziz bukan hanya tentang mempertahankan Jessica.',
      'Ia harus memahami apa yang masih ia yakini, nilai apa yang ingin ia pertahankan, dan kehidupan seperti apa yang sebenarnya ingin ia bangun.',
      'Karena seseorang tidak harus kehilangan jati dirinya untuk membuktikan bahwa ia mencintai orang lain.',
    ],
    win: [0.6, 17.4],
  },
  {
    id: 's11',
    title: 'Refleksi Filosofis',
    start: 212,
    dur: 21,
    narr: [
      'Mungkin ada satu hal yang sering kita lupakan.',
      'Kita bisa mencintai seseorang tanpa harus memiliki jalan hidup yang sama dengannya.',
      'Kita bisa menghargai seseorang tanpa harus menyetujui semua pilihannya.',
      'Dan terkadang, keputusan paling sulit bukanlah memilih antara bertahan atau pergi. Melainkan berani jujur tentang siapa diri kita, apa yang kita yakini, dan kehidupan seperti apa yang benar-benar bisa kita jalani.',
      'Karena cinta bukan hanya tentang menemukan seseorang untuk dipertahankan. Tetapi memahami apakah dua kehidupan memang bisa berjalan bersama.',
    ],
    win: [0.4, 20.6],
  },
  {
    id: 's12',
    title: 'Referensi Ilmiah',
    start: 233,
    dur: 7,
    narr: [],
    win: [0, 7],
  },
];

export const OPEN_LINE = 'Kalau suatu hari kita harus memilih?';

export const DIALOG = {
  jessica:
    'Aku tidak ingin kita hanya memikirkan apa yang kita rasakan sekarang. Aku ingin tahu apakah kita benar-benar punya masa depan yang bisa dijalani bersama.',
  aziz:
    'Aku juga sedang mencoba memahami diriku sendiri. Aku tidak ingin kita bertahan hanya karena takut kehilangan, tetapi mengabaikan hal-hal yang sebenarnya penting bagi kehidupan kita.',
  narr: 'Untuk pertama kalinya, mereka tidak hanya membicarakan perasaan, tetapi juga kenyataan.',
};

export const CLOSING = 'Jangan sampai kita begitu sibuk mempertahankan seseorang, hingga lupa memahami diri sendiri.';

export const REFS = [
  {a: 'Festinger (1957)', t: 'A Theory of Cognitive Dissonance.', d: 'Stanford University Press.'},
  {a: 'Arkes & Blumer (1985)', t: 'The Psychology of Sunk Cost.', d: 'Organizational Behavior and Human Decision Processes, 35, 124–140.'},
  {a: 'Bowlby (1969)', t: 'Attachment and Loss, Vol. 1: Attachment.', d: 'Hogarth Press.'},
  {a: 'Curtis & Ellison (2002)', t: 'Religious Heterogamy and Marital Conflict.', d: 'Journal of Family Issues, 23(4), 551–576.'},
];
