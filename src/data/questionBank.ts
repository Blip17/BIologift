import { TopicKey } from '../types/game';
import {
  calculateExpectedOffspring,
  computeDihybridCross,
  computeMonohybridCross,
  generateGametes,
} from '../utils/geneticsEngine';

export interface BankQuestion {
  id: string;
  topic: TopicKey;
  difficulty: 1 | 2 | 3 | 4 | 5;
  format: 'mcq' | 'numeric' | 'text';
  prompt: string;
  options?: string[];
  correctAnswer: string;
  acceptedNumeric?: number;
  explanation: string;
  misconceptionHint: string;
  isAdditionalKnowledge?: boolean;
}

const STATIC_QUESTIONS: BankQuestion[] = [
  // ZONE 1: Terminology
  {
    id: 'q_t1',
    topic: 'terminology',
    difficulty: 1,
    format: 'mcq',
    prompt: 'Apa yang dimaksud dengan Parental (P) dalam persilangan genetika?',
    options: [
      'Induk yang disilangkan',
      'Keturunan hasil persilangan',
      'Sel kelamin pembawa satu alel',
      'Bentuk alternatif suatu gen',
    ],
    correctAnswer: 'Induk yang disilangkan',
    explanation: 'Parental (P) adalah individu induk yang disilangkan untuk menghasilkan keturunan (Filial/F).',
    misconceptionHint: 'Jangan tertukar antara P (Parental = induk) dengan F (Filial = keturunan).',
  },
  {
    id: 'q_t2',
    topic: 'terminology',
    difficulty: 1,
    format: 'mcq',
    prompt: 'Sel kelamin yang membawa satu alel dari setiap pasangan gen disebut...',
    options: ['Gamet (G)', 'Genotipe', 'Homozigot', 'Filial (F)'],
    correctAnswer: 'Gamet (G)',
    explanation: 'Gamet (G) adalah sel kelamin haploid yang membawa tepat satu alel dari tiap pasangan gen induk.',
    misconceptionHint: 'Individu diploid punya sepasang alel (mis. Mm), sedangkan gamet hanya membawa satu alel (M atau m).',
  },
  {
    id: 'q_t3',
    topic: 'terminology',
    difficulty: 2,
    format: 'mcq',
    prompt: 'Susunan gen atau alel suatu individu yang dilambangkan dengan huruf seperti Mm atau HHbb disebut...',
    options: ['Genotipe', 'Fenotipe', 'Alel', 'Filial'],
    correctAnswer: 'Genotipe',
    explanation: 'Genotipe adalah susunan genetik (alel) suatu individu, sedangkan sifat yang tampak disebut fenotipe.',
    misconceptionHint: 'Ingat: GENotipe = susunan GEN (huruf); FENotipe = sifat fisik/tampak (misal bulat, hitam).',
  },
  {
    id: 'q_t4',
    topic: 'terminology',
    difficulty: 2,
    format: 'mcq',
    prompt: 'Manakah pasangan alel yang tergolong homozigot resesif?',
    options: ['aa', 'AA', 'Aa', 'AB'],
    correctAnswer: 'aa',
    explanation: 'Homozigot resesif memiliki sepasang alel resesif yang sama (kedua huruf kecil), seperti aa atau mm.',
    misconceptionHint: 'Homozigot = sepasang alel sama (AA atau aa). Dominan huruf besar (AA), resesif huruf kecil (aa).',
  },
  {
    id: 'q_t5',
    topic: 'terminology',
    difficulty: 3,
    format: 'mcq',
    prompt: 'Persilangan yang mengamati dua sifat beda sekaligus (misalnya warna bulu dan panjang rambut) adalah...',
    options: [
      'Persilangan dihibrid',
      'Persilangan monohibrid dominan',
      'Persilangan monohibrid intermediet',
      'Mutasi kromosom',
    ],
    correctAnswer: 'Persilangan dihibrid',
    explanation: 'Dihibrid berasal dari "di" (dua), yaitu persilangan yang mengamati dua sifat beda sekaligus.',
    misconceptionHint: 'Mono = 1 sifat (monohibrid); Di = 2 sifat (dihibrid).',
  },
  {
    id: 'q_t6',
    topic: 'terminology',
    difficulty: 3,
    format: 'mcq',
    prompt: 'Mengapa pada persilangan monohibrid intermediet rasio fenotipe F2 berbeda dari dominansi penuh?',
    options: [
      'Individu heterozigot memunculkan sifat perpaduan (dominansi tidak sempurna)',
      'Alel resesif mati saat masih embrio',
      'Gamet yang terbentuk berjumlah empat macam',
      'Individu homozigot dominan selalu berwarna putih',
    ],
    correctAnswer: 'Individu heterozigot memunculkan sifat perpaduan (dominansi tidak sempurna)',
    explanation: 'Pada intermediet, alel dominan tidak menutupi alel resesif secara penuh sehingga heterozigot memiliki fenotipe antara (1:2:1).',
    misconceptionHint: 'Pada dominansi penuh, Aa = AA. Pada intermediet, Aa memiliki fenotipe khas di antara AA dan aa.',
  },

  // ZONE 2: Monohybrid Dominance
  {
    id: 'q_m1',
    topic: 'monohybrid',
    difficulty: 2,
    format: 'mcq',
    prompt: 'Semangka lonjong (mm) disilangkan dengan semangka bulat (MM). Bagaimana genotipe dan fenotipe F1?',
    options: [
      '100% Mm (bulat)',
      '100% MM (bulat)',
      '50% Mm (bulat) : 50% mm (lonjong)',
      '100% Mm (lonjong)',
    ],
    correctAnswer: '100% Mm (bulat)',
    explanation: 'Gamet mm adalah m dan gamet MM adalah M. Penggabungannya menghasilkan 100% Mm dengan fenotipe bulat (M dominan).',
    misconceptionHint: 'Pastikan menentukan gamet dari masing-masing induk terlebih dahulu: mm -> m, MM -> M.',
  },
  {
    id: 'q_m2',
    topic: 'monohybrid',
    difficulty: 3,
    format: 'mcq',
    prompt: 'Jika F1 semangka (Mm) disilangkan sesamanya, bagaimanakah rasio genotipe F2?',
    options: ['1 MM : 2 Mm : 1 mm', '3 MM : 1 mm', '2 MM : 1 Mm : 1 mm', '1 MM : 1 Mm : 1 mm'],
    correctAnswer: '1 MM : 2 Mm : 1 mm',
    explanation: 'Dari papan Punnett Mm × Mm dihasilkan sel MM, Mm, Mm, dan mm, sehingga rasio genotipenya 1 MM : 2 Mm : 1 mm.',
    misconceptionHint: 'Rasio 3 : 1 adalah rasio FENOTIPE (3 bulat : 1 lonjong), bukan rasio genotipe!',
  },

  // ZONE 3: Intermediate
  {
    id: 'q_i1',
    topic: 'intermediate',
    difficulty: 3,
    format: 'mcq',
    prompt: 'Pada persilangan kelinci hitam (RR) × putih (rr) secara intermediet, berapakah rasio fenotipe F2 (Rr × Rr)?',
    options: [
      '1 hitam : 2 intermediet : 1 putih',
      '3 hitam : 1 putih',
      '2 hitam : 1 intermediet : 1 putih',
      '1 hitam : 1 putih',
    ],
    correctAnswer: '1 hitam : 2 intermediet : 1 putih',
    explanation: 'Karena intermediet, Rr menampakkan fenotipe perpaduan sehingga rasio fenotipe sama dengan rasio genotipe (1:2:1).',
    misconceptionHint: 'Hati-hati! Soal menyebut "intermediet", jadi Rr TIDAK digabung ke hitam.',
  },

  // ZONE 4: Dihybrid Backcross (Cat)
  {
    id: 'q_db1',
    topic: 'dihybrid_backcross',
    difficulty: 3,
    format: 'mcq',
    prompt: 'Kucing hitam tubuh kecil (HHbb) disilangkan dengan putih tubuh besar (hhBB). Apakah genotipe F1-nya?',
    options: ['100% HhBb', '50% HhBb : 50% HHbb', '100% HHBB', '100% hhbb'],
    correctAnswer: '100% HhBb',
    explanation: 'HHbb hanya membentuk gamet Hb, dan hhBB hanya membentuk gamet hB. Gabungannya menghasilkan 100% HhBb.',
    misconceptionHint: 'Jangan lupa menyusun alel sejenis berpasangan: H dengan h, B dengan b -> HhBb.',
  },
  {
    id: 'q_db2',
    topic: 'dihybrid_backcross',
    difficulty: 4,
    format: 'mcq',
    prompt: 'F1 kucing (HhBb) disilangkan kembali dengan induk HHbb (backcross). Berapakah rasio genotipe F2?',
    options: [
      '1 HHBb : 1 HHbb : 1 HhBb : 1 Hhbb',
      '9 : 3 : 3 : 1',
      '1 HHBB : 2 HhBb : 1 hhbb',
      '3 HHBb : 1 Hhbb',
    ],
    correctAnswer: '1 HHBb : 1 HHbb : 1 HhBb : 1 Hhbb',
    explanation: 'Gamet HhBb ada 4 (HB, Hb, hB, hb), sedangkan HHbb hanya menghasilkan 1 gamet (Hb). Hasilnya 4 genotipe masing-masing 1/4.',
    misconceptionHint: 'Perhatikan bahwa soal menyilangkan HhBb × HHbb (backcross), BUKAN HhBb × HhBb!',
  },
  {
    id: 'q_db3',
    topic: 'dihybrid_backcross',
    difficulty: 4,
    format: 'mcq',
    prompt: 'Manakah kesalahan umum saat siswa menentukan gamet dari kucing bergenotipe HHbb?',
    options: [
      'Menuliskan gamet HH dan bb, padahal gamet harus membawa 1 alel dari tiap gen (Hb)',
      'Menuliskan gamet Hb sebanyak 1 macam',
      'Menggabungkan gamet Hb dengan hB menjadi HhBb',
      'Menyatakan HhBb sebagai heterozigot ganda',
    ],
    correctAnswer: 'Menuliskan gamet HH dan bb, padahal gamet harus membawa 1 alel dari tiap gen (Hb)',
    explanation: 'Gamet membawa SATU alel dari gen H dan SATU alel dari gen B, sehingga HHbb hanya menghasilkan gamet Hb.',
    misconceptionHint: 'Gamet bukan pasangan alel sejenis (HH), melainkan kombinasi lintas lokus (H + b = Hb).',
  },

  // ZONE 5: Advanced Dihybrid (Guinea Pig)
  {
    id: 'q_da1',
    topic: 'dihybrid_advanced',
    difficulty: 4,
    format: 'mcq',
    prompt: 'Pada persilangan marmot AaBb × AaBb (cokelat rambut pendek dominan), berapakah rasio fenotipe F2?',
    options: ['9 : 3 : 3 : 1', '1 : 2 : 1', '3 : 1', '1 : 1 : 1 : 1'],
    correctAnswer: '9 : 3 : 3 : 1',
    explanation: 'Persilangan dihibrid heterozigot penuh AaBb × AaBb dengan dominansi penuh menghasilkan rasio fenotipe klasik 9 : 3 : 3 : 1.',
    misconceptionHint: '9 (2 sifat dominan) : 3 (dominan-resesif) : 3 (resesif-dominan) : 1 (2 sifat resesif).',
  },
  {
    id: 'q_da2',
    topic: 'dihybrid_advanced',
    difficulty: 5,
    format: 'mcq',
    prompt:
      'Jika F2 marmot (AaBb × AaBb) berjumlah 8 ekor, nilai harapan (expected value) marmot putih rambut panjang (aabb) adalah 0,5. Mengapa tidak otomatis dibulatkan menjadi 1?',
    options: [
      'Karena 0,5 adalah nilai harapan statistik (8 × 1/16), sedangkan jumlah individu nyata harus bilangan bulat',
      'Karena marmot berbulu putih tidak bisa hidup bersama induknya',
      'Karena peluang aabb pada AaBb × AaBb adalah 1/8',
      'Karena alel aabb bersifat intermediet',
    ],
    correctAnswer:
      'Karena 0,5 adalah nilai harapan statistik (8 × 1/16), sedangkan jumlah individu nyata harus bilangan bulat',
    explanation:
      'Peluang aabb adalah 1/16. Maka 8 × 1/16 = 0,5 merupakan rata-rata harapan matematis; dalam kelompok nyata 8 ekor, jumlah riilnya 0 atau bilangan bulat lain.',
    misconceptionHint: 'Jangan diam-diam mengubah 0,5 menjadi 1. Bedakan nilai harapan statistik (0,5) dengan kenyataan biologis bilangan bulat.',
  },

  // ZONE 6: Biotech Intro & Products
  {
    id: 'q_bi1',
    topic: 'biotech_intro',
    difficulty: 1,
    format: 'mcq',
    prompt: 'Apakah definisi paling tepat dari bioteknologi?',
    options: [
      'Pemanfaatan makhluk hidup, sel, atau proses biologis untuk menghasilkan produk atau jasa yang berguna',
      'Penggunaan mesin mekanik tanpa organisme untuk mempercepat panen',
      'Pemupukan kimia dosis tinggi pada tanah pertanian',
      'Pengawetan makanan hanya dengan pembekuan fisik',
    ],
    correctAnswer:
      'Pemanfaatan makhluk hidup, sel, atau proses biologis untuk menghasilkan produk atau jasa yang berguna',
    explanation: 'Bioteknologi melibatkan agen biologis (mikroorganisme, sel, atau sistem biologis) untuk menghasilkan barang/jasa bermanfaat.',
    misconceptionHint: 'Kata kunci bioteknologi selalu melibatkan makhluk hidup, sel, atau proses biologis.',
  },
  {
    id: 'q_bi2',
    topic: 'biotech_intro',
    difficulty: 2,
    format: 'mcq',
    prompt: 'Manakah pasangan contoh yang tepat untuk Bioteknologi Pangan?',
    options: [
      'Tempe, yogurt, keju, roti, dan kecap',
      'Kultur jaringan, tanaman tahan hama, dan irigasi',
      'Insulin rekombinan, vaksin Hepatitis B, dan antibiotik',
      'Inseminasi buatan dan bayi tabung',
    ],
    correctAnswer: 'Tempe, yogurt, keju, roti, dan kecap',
    explanation: 'Bioteknologi pangan menerapkan proses biologis (fermentasi) pada produksi dan pengolahan makanan.',
    misconceptionHint: 'Pangan = makanan/minuman (tempe, yogurt, keju, roti, kecap).',
  },
  {
    id: 'q_bp1',
    topic: 'biotech_products',
    difficulty: 2,
    format: 'mcq',
    prompt: 'Mikroorganisme utama yang digunakan untuk memfermentasi kedelai menjadi tempe adalah...',
    options: ['Rhizopus oligosporus', 'Aspergillus oryzae', 'Saccharomyces cerevisiae', 'Lactobacillus bulgaricus'],
    correctAnswer: 'Rhizopus oligosporus',
    explanation: 'Tempe dibuat dari kedelai yang difermentasi oleh jamur Rhizopus oligosporus.',
    misconceptionHint: 'Kedelai + Rhizopus oligosporus -> Tempe; Kedelai + Aspergillus oryzae -> Kecap.',
  },
  {
    id: 'q_bp2',
    topic: 'biotech_products',
    difficulty: 3,
    format: 'mcq',
    prompt: 'Bakteri yang berperan membentuk lembaran selulosa nata de coco dari air kelapa adalah...',
    options: [
      'Komagataeibacter xylinus (Acetobacter xylinum)',
      'Lactobacillus casei strain Shirota',
      'Streptococcus thermophilus',
      'Neurospora intermedia',
    ],
    correctAnswer: 'Komagataeibacter xylinus (Acetobacter xylinum)',
    explanation: 'Komagataeibacter xylinus (dulu dikenal sebagai Acetobacter xylinum) mengubah gula air kelapa menjadi selulosa nata de coco.',
    misconceptionHint: 'Ingat nata de coco = air kelapa + Komagataeibacter xylinus / Acetobacter xylinum.',
  },
  {
    id: 'q_bp3',
    topic: 'biotech_products',
    difficulty: 3,
    format: 'mcq',
    prompt: 'Organisme yang direkayasa secara modern untuk menghasilkan vaksin Hepatitis B adalah...',
    options: [
      'Ragi rekombinan (umumnya Saccharomyces cerevisiae)',
      'Jamur tempe Rhizopus oligosporus',
      'Bakteri Lactobacillus bulgaricus',
      'Bakteri Bacillus thuringiensis',
    ],
    correctAnswer: 'Ragi rekombinan (umumnya Saccharomyces cerevisiae)',
    explanation: 'Vaksin Hepatitis B modern diproduksi oleh ragi rekombinan (Saccharomyces cerevisiae) untuk menghasilkan antigen permukaan virus.',
    misconceptionHint: 'Insulin = E. coli/ragi rekayasa; Vaksin Hepatitis B = ragi rekombinan Saccharomyces cerevisiae.',
  },
  {
    id: 'q_bp4',
    topic: 'biotech_products',
    difficulty: 3,
    format: 'mcq',
    prompt: 'Mikroorganisme yang umum digunakan dalam pembuatan oncom merah adalah...',
    options: [
      'Neurospora intermedia / spesies Neurospora',
      'Aspergillus oryzae',
      'Lactococcus lactis',
      'Escherichia coli',
    ],
    correctAnswer: 'Neurospora intermedia / spesies Neurospora',
    explanation: 'Oncom merah menggunakan Neurospora intermedia / Neurospora sp., sedangkan oncom hitam dapat menggunakan Rhizopus sp.',
    misconceptionHint: 'Oncom merah bercorak jingga karena spora Neurospora; tempe berwarna putih oleh Rhizopus oligosporus.',
  },

  // ZONE 7: Tissue Culture & Agriculture
  {
    id: 'q_ta1',
    topic: 'tissue_agriculture',
    difficulty: 2,
    format: 'mcq',
    prompt: 'Kemampuan sel tumbuhan untuk berkembang kembali menjadi satu individu tumbuhan utuh disebut...',
    options: ['Totipotensi', 'Aklimatisasi', 'Fermentasi', 'Dominansi'],
    correctAnswer: 'Totipotensi',
    explanation: 'Kultur jaringan memanfaatkan sifat totipotensi sel tumbuhan agar potongan jaringan kecil (eksplan) tumbuh menjadi tanaman lengkap.',
    misconceptionHint: 'Totipotensi = potensi total sel menjadi individu utuh; aklimatisasi = tahap adaptasi ke lingkungan tanam.',
  },
  {
    id: 'q_ta2',
    topic: 'tissue_agriculture',
    difficulty: 3,
    format: 'mcq',
    prompt: 'Urutan tahapan kultur jaringan yang benar adalah...',
    options: [
      'Pemilihan eksplan -> Sterilisasi -> Penanaman di media nutrisi steril -> Multiplikasi & aklimatisasi',
      'Sterilisasi -> Aklimatisasi -> Pemilihan eksplan -> Penanaman di media',
      'Penanaman di tanah -> Pemilihan eksplan -> Sterilisasi -> Multiplikasi',
      'Aklimatisasi -> Pemilihan eksplan -> Sterilisasi -> Media nutrisi',
    ],
    correctAnswer: 'Pemilihan eksplan -> Sterilisasi -> Penanaman di media nutrisi steril -> Multiplikasi & aklimatisasi',
    explanation: 'Eksplan dipilih, disterilkan agar bebas kontaminasi, ditanam di media agar steril, lalu diperbanyak dan diaklimatisasi.',
    misconceptionHint: 'Sterilisasi harus dilakukan SEBELUM eksplan ditanam di media nutrisi agar jamur/bakteri tidak merusak kultur.',
  },
  {
    id: 'q_ta3',
    topic: 'tissue_agriculture',
    difficulty: 3,
    format: 'mcq',
    prompt: 'Bagaimana bakteri Bacillus thuringiensis (Bt) mengendalikan hama serangga pertanian?',
    options: [
      'Menghasilkan protein insektisida yang merusak sistem pencernaan larva serangga rentan setelah tertelan',
      'Mengubah daun tanaman menjadi beracun bagi semua mamalia',
      'Membunuh gulma melalui fermentasi akar',
      'Meningkatkan pH tanah hingga serangga tidak bisa berjalan',
    ],
    correctAnswer: 'Menghasilkan protein insektisida yang merusak sistem pencernaan larva serangga rentan setelah tertelan',
    explanation: 'Bt menghasilkan protein kristal insektisida yang aktif di saluran pencernaan larva hama sasaran.',
    misconceptionHint: 'Bt bekerja secara spesifik pada saluran pencernaan larva serangga yang menelan proteinnya.',
  },
  {
    id: 'q_ta4',
    topic: 'tissue_agriculture',
    difficulty: 2,
    format: 'mcq',
    prompt: 'Manakah yang BUKAN termasuk lima prinsip Panca Usaha Tani?',
    options: [
      'Rekayasa genetika bakteri di laboratorium',
      'Penggunaan bibit unggul',
      'Pengolahan tanah yang baik',
      'Pengendalian hama dan penyakit',
    ],
    correctAnswer: 'Rekayasa genetika bakteri di laboratorium',
    explanation: 'Panca Usaha Tani meliputi: bibit unggul, pengolahan tanah, pemupukan tepat, pengendalian hama/penyakit, dan irigasi.',
    misconceptionHint: 'Ingat 5 prinsip Panca Usaha Tani: Bibit unggul, Pengolahan tanah, Pemupukan, Pengendalian hama, dan Pengairan.',
  },

  // ZONE 8: Reproductive Biotechnology (IUI & IVF)
  {
    id: 'q_r1',
    topic: 'repro_iui_ivf',
    difficulty: 2,
    format: 'mcq',
    prompt: 'Di manakah proses pembuahan (fertilisasi) terjadi pada prosedur Inseminasi Buatan (IUI)?',
    options: [
      'Di dalam tubuh ibu (di saluran reproduksi)',
      'Di dalam cawan petri laboratorium',
      'Di dalam inkubator embrio',
      'Di luar tubuh sebelum sperma disiapkan',
    ],
    correctAnswer: 'Di dalam tubuh ibu (di saluran reproduksi)',
    explanation: 'Pada IUI, sperma yang telah disiapkan dimasukkan ke dalam rahim menjelang ovulasi, lalu fertilisasi terjadi secara alami di dalam tubuh.',
    misconceptionHint: 'IUI = fertilisasi DI DALAM tubuh; IVF (bayi tabung) = fertilisasi DI LUAR tubuh (laboratorium).',
  },
  {
    id: 'q_r2',
    topic: 'repro_iui_ivf',
    difficulty: 3,
    format: 'mcq',
    prompt: 'Manakah urutan tahapan Bayi Tabung (IVF) yang benar?',
    options: [
      'Stimulasi ovarium -> Pengambilan sel telur -> Fertilisasi di laboratorium -> Perkembangan embrio -> Transfer embrio ke rahim',
      'Pengambilan sel telur -> Transfer embrio -> Stimulasi ovarium -> Fertilisasi di lab',
      'Penempatan sperma di rahim -> Stimulasi ovarium -> Pengambilan embrio',
      'Fertilisasi di dalam tubuh -> Pengambilan embrio -> Inkubasi laboratorium',
    ],
    correctAnswer:
      'Stimulasi ovarium -> Pengambilan sel telur -> Fertilisasi di laboratorium -> Perkembangan embrio -> Transfer embrio ke rahim',
    explanation: 'IVF diawali stimulasi ovarium, pengambilan sel telur (ovum), pembuahan di lab, kultur embrio, dan transfer embrio ke rahim.',
    misconceptionHint: 'Sel telur tidak bisa langsung dibuahi di lab sebelum distimulasi dan diambil terlebih dahulu.',
  },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Dynamically generates fresh genetic calculation questions using the genetics engine
 * so answer keys are mathematically guaranteed and varied every run.
 */
export function generateDynamicGeneticQuestion(topic: TopicKey): BankQuestion | null {
  if (topic === 'monohybrid') {
    const counts = [40, 60, 80, 100, 120];
    const n = counts[Math.floor(Math.random() * counts.length)];
    const cross = computeMonohybridCross('Mm', 'Mm', 'complete', {
      dominantAllele: 'M',
      recessiveAllele: 'm',
      dominantLabel: 'Bulat',
      recessiveLabel: 'Lonjong',
    });
    const askType = Math.random() > 0.5 ? 'mm' : 'bulat';
    if (askType === 'mm') {
      const mmCount = cross.genotypeCounts['mm'] || 0;
      const ans = calculateExpectedOffspring(n, mmCount, cross.totalCells);
      return {
        id: `dyn_mono_${n}_mm_${Date.now()}`,
        topic: 'monohybrid',
        difficulty: 4,
        format: 'numeric',
        prompt: `Persilangan F1 semangka bulat (Mm × Mm) menghasilkan ${n} keturunan. Berapakah jumlah keturunan bergenotipe mm (lonjong)?`,
        correctAnswer: String(ans),
        acceptedNumeric: ans,
        explanation: `Pada Mm × Mm, peluang genotipe mm adalah ${mmCount}/${cross.totalCells} = 1/4. Maka ${n} × 1/4 = ${ans} individu.`,
        misconceptionHint: 'Peluang mm pada persilangan Mm × Mm adalah 1/4, bukan 1/2 atau 3/4.',
      };
    } else {
      const bulatCount = cross.phenotypeCounts['Bulat'] || 0;
      const ans = calculateExpectedOffspring(n, bulatCount, cross.totalCells);
      return {
        id: `dyn_mono_${n}_bulat_${Date.now()}`,
        topic: 'monohybrid',
        difficulty: 4,
        format: 'numeric',
        prompt: `Persilangan F1 semangka (Mm × Mm) menghasilkan ${n} keturunan. Berapakah jumlah keturunan berfenotipe bulat?`,
        correctAnswer: String(ans),
        acceptedNumeric: ans,
        explanation: `Fenotipe bulat (MM dan Mm) berpeluang ${bulatCount}/${cross.totalCells} = 3/4. Maka ${n} × 3/4 = ${ans} buah.`,
        misconceptionHint: 'Fenotipe bulat mencakup homozigot dominan (MM) dan heterozigot (Mm), total 3/4.',
      };
    }
  }

  if (topic === 'intermediate') {
    const counts = [16, 20, 24, 32, 40];
    const n = counts[Math.floor(Math.random() * counts.length)];
    const cross = computeMonohybridCross('Rr', 'Rr', 'incomplete', {
      dominantAllele: 'R',
      recessiveAllele: 'r',
      dominantLabel: 'Hitam',
      recessiveLabel: 'Putih',
      intermediateLabel: 'Intermediet',
    });
    const askInter = Math.random() > 0.5;
    if (askInter) {
      const rCount = cross.genotypeCounts['Rr'] || 0;
      const ans = calculateExpectedOffspring(n, rCount, cross.totalCells);
      return {
        id: `dyn_inter_${n}_Rr_${Date.now()}`,
        topic: 'intermediate',
        difficulty: 4,
        format: 'numeric',
        prompt: `Persilangan intermediet kelinci Rr × Rr menghasilkan ${n} anak. Berapakah jumlah anak berfenotipe intermediet (Rr)?`,
        correctAnswer: String(ans),
        acceptedNumeric: ans,
        explanation: `Rasio fenotipe intermediet 1 hitam : 2 intermediet : 1 putih. Peluang Rr = 2/4 = 1/2. Jadi ${n} × 2/4 = ${ans}.`,
        misconceptionHint: 'Pada sifat intermediet, Rr berpeluang 2/4 (setengah dari total F2).',
      };
    } else {
      const rrCount = cross.genotypeCounts['rr'] || 0;
      const ans = calculateExpectedOffspring(n, rrCount, cross.totalCells);
      return {
        id: `dyn_inter_${n}_rr_${Date.now()}`,
        topic: 'intermediate',
        difficulty: 4,
        format: 'numeric',
        prompt: `Persilangan intermediet kelinci Rr × Rr menghasilkan ${n} anak. Berapakah jumlah anak berwarna putih (rr)?`,
        correctAnswer: String(ans),
        acceptedNumeric: ans,
        explanation: `Peluang putih (rr) = ${rrCount}/${cross.totalCells} = 1/4. Jadi ${n} × 1/4 = ${ans} kelinci putih.`,
        misconceptionHint: 'Kelinci putih (rr) adalah 1/4 bagian pada rasio 1 : 2 : 1.',
      };
    }
  }

  if (topic === 'dihybrid_backcross') {
    const counts = [12, 16, 20, 24, 32];
    const n = counts[Math.floor(Math.random() * counts.length)];
    const cross = computeDihybridCross(
      'HhBb',
      'HHbb',
      { dominantAllele: 'H', recessiveAllele: 'h', dominantLabel: 'Hitam', recessiveLabel: 'Putih' },
      { dominantAllele: 'B', recessiveAllele: 'b', dominantLabel: 'Besar', recessiveLabel: 'Kecil' }
    );
    const ans = calculateExpectedOffspring(n, cross.genotypeCounts['HHbb'] || 1, cross.totalCells);
    const gametes = generateGametes('HhBb').join(', ');
    return {
      id: `dyn_bc_${n}_${Date.now()}`,
      topic: 'dihybrid_backcross',
      difficulty: 4,
      format: 'numeric',
      prompt: `Pada persilangan balik kucing HhBb × HHbb (gamet HhBb: ${gametes}), jika lahir ${n} anak kucing, berapakah perkiraan jumlah genotipe Hhbb?`,
      correctAnswer: String(ans),
      acceptedNumeric: ans,
      explanation: `Pada HhBb × HHbb, keempat genotipe (HHBb, HHbb, HhBb, Hhbb) masing-masing berpeluang 1/4. Maka ${n}/4 = ${ans}.`,
      misconceptionHint: 'HhBb × HHbb menghasilkan 4 kemungkinan sama rata (N/4), bukan 9:3:3:1.',
    };
  }

  if (topic === 'dihybrid_advanced') {
    const counts = [8, 16, 32];
    const n = counts[Math.floor(Math.random() * counts.length)];
    const cross = computeDihybridCross(
      'AaBb',
      'AaBb',
      { dominantAllele: 'A', recessiveAllele: 'a', dominantLabel: 'Cokelat', recessiveLabel: 'Putih' },
      { dominantAllele: 'B', recessiveAllele: 'b', dominantLabel: 'Pendek', recessiveLabel: 'Panjang' }
    );
    const aabbCount = cross.genotypeCounts['aabb'] || 1;
    const ans = calculateExpectedOffspring(n, aabbCount, cross.totalCells);
    return {
      id: `dyn_da_${n}_${Date.now()}`,
      topic: 'dihybrid_advanced',
      difficulty: 5,
      format: 'numeric',
      prompt: `Marmot AaBb × AaBb menghasilkan ${n} keturunan F2. Hitunglah nilai harapan statistik jumlah marmot berbulu putih rambut panjang (aabb)! (Gunakan titik atau koma untuk desimal jika perlu)`,
      correctAnswer: String(ans),
      acceptedNumeric: ans,
      explanation: `Peluang aabb pada AaBb × AaBb adalah 1/16. Maka ${n} × 1/16 = ${ans}.${ans === 0.5 ? ' Ingat: 0,5 adalah nilai harapan statistik, bukan berarti setengah ekor marmot secara fisik!' : ''}`,
      misconceptionHint: 'Kalikan jumlah keturunan N dengan peluang 1/16. Jangan dibulatkan sembarangan menjadi 1 jika hasilnya 0,5.',
    };
  }

  return null;
}

export function getQuestionsForTopic(topic: TopicKey, count = 4): BankQuestion[] {
  const pool = STATIC_QUESTIONS.filter((q) => q.topic === topic);
  const dyn = generateDynamicGeneticQuestion(topic);
  const combined = dyn ? [dyn, ...pool] : pool;
  return shuffle(combined).slice(0, count);
}

export function getMixedQuestions(count = 8, topics?: TopicKey[]): BankQuestion[] {
  const base = topics
    ? STATIC_QUESTIONS.filter((q) => topics.includes(q.topic))
    : [...STATIC_QUESTIONS];

  const dynTopics: TopicKey[] = ['monohybrid', 'intermediate', 'dihybrid_backcross', 'dihybrid_advanced'];
  const extra: BankQuestion[] = [];
  for (const t of dynTopics) {
    if (!topics || topics.includes(t)) {
      const q = generateDynamicGeneticQuestion(t);
      if (q) extra.push(q);
    }
  }
  return shuffle([...extra, ...base]).slice(0, count);
}
