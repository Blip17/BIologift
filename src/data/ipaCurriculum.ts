import { IpaAchievementDef, IpaFormulaDef, IpaModuleId, IpaModuleMeta, IpaTopicKey } from '../types/ipa';

export const IPA_TOPIC_LABELS: Record<IpaTopicKey, string> = {
  resistance: 'M1 · Hambatan Kawat (R = ρL/A)',
  energy_vit: 'M2 · Energi Listrik (W = V·I·t)',
  energy_resistor: 'M3 · Energi pada Resistor (W = I²Rt)',
  power_wt: 'M4 · Daya dari Usaha & Waktu (P = W/t)',
  power_v2r: 'M5 · Daya dari Tegangan & Hambatan (P = V²/R)',
  appliance_iron: 'M6 · Penerapan Listrik Setrika & kWh',
  atom_mol_ion: 'M7 · Atom, Molekul, dan Ion',
  ion_protons_electrons: 'M8 · Proton & Elektron pada Ion',
  isotop_isobar_isoton: 'M9 · Isotop, Isobar, dan Isoton',
  addictive_psychotropic: 'M10 · Zat Adiktif & Psikotropika',
};

export const IPA_FORMULAS: IpaFormulaDef[] = [
  {
    id: 'f_resistance',
    title: 'Hambatan Kawat Penghantar',
    equation: 'R = ρ × L / A',
    tokens: ['R', '=', 'ρ', '×', 'L', '/', 'A'],
    distractorTokens: ['V', 't', 'I²'],
    moduleId: 1,
    topic: 'resistance',
    whenToUse:
      'Gunakan ketika soal menyebutkan hambat jenis bahan (ρ), panjang kawat (L), dan luas penampang kawat (A).',
    commonMistake:
      'Lupa mengonversi luas penampang dari mm² ke m² (1 mm² = 10⁻⁶ m²), sehingga hasil salah faktor 1.000.000×.',
    variables: [
      { symbol: 'R', name: 'Hambatan listrik', unit: 'Ω (Ohm)' },
      { symbol: 'ρ', name: 'Hambat jenis bahan', unit: 'Ωm' },
      { symbol: 'L', name: 'Panjang kawat', unit: 'm' },
      { symbol: 'A', name: 'Luas penampang', unit: 'm²', note: '1 mm² = 1 × 10⁻⁶ m²' },
    ],
    workedExample: {
      question: 'Kawat tembaga L = 20 m, A = 0,5 mm², ρ = 1,7 × 10⁻⁸ Ωm. Hitung R!',
      steps: [
        'Konversi luas penampang: A = 0,5 mm² = 0,5 × 10⁻⁶ m²',
        'Substitusi ke rumus: R = (1,7 × 10⁻⁸ × 20) / (0,5 × 10⁻⁶)',
        'Hitung pembilang: 3,4 × 10⁻⁷ / (0,5 × 10⁻⁶) = 0,68 Ω',
      ],
      answer: '0,68 Ω',
    },
  },
  {
    id: 'f_energy_vit',
    title: 'Energi Listrik (Tegangan, Arus, Waktu)',
    equation: 'W = V × I × t',
    tokens: ['W', '=', 'V', '×', 'I', '×', 't'],
    distractorTokens: ['R', 'A', '/'],
    moduleId: 2,
    topic: 'energy_vit',
    whenToUse:
      'Gunakan jika diketahui beda potensial/tegangan (V), kuat arus (I), dan lama pemakaian (t).',
    commonMistake:
      'Langsung mengalikan menit tanpa mengubahnya ke detik (1 menit = 60 detik).',
    variables: [
      { symbol: 'W', name: 'Energi listrik', unit: 'J (Joule)' },
      { symbol: 'V', name: 'Tegangan listrik', unit: 'V (Volt)' },
      { symbol: 'I', name: 'Kuat arus listrik', unit: 'A (Ampere)' },
      { symbol: 't', name: 'Waktu pemakaian', unit: 's (detik)' },
    ],
    workedExample: {
      question: 'Alat listrik bekerja pada V = 220 V, I = 2 A, t = 5 menit. Hitung energinya!',
      steps: [
        'Konversi waktu: t = 5 × 60 = 300 s',
        'W = 220 × 2 × 300',
        'W = 132.000 J',
      ],
      answer: '132.000 J',
    },
  },
  {
    id: 'f_energy_resistor',
    title: 'Energi Listrik pada Resistor',
    equation: 'W = I² × R × t',
    tokens: ['W', '=', 'I²', '×', 'R', '×', 't'],
    distractorTokens: ['V', 'L', '/'],
    moduleId: 3,
    topic: 'energy_resistor',
    whenToUse:
      'Gunakan ketika soal memberi kuat arus (I), hambatan resistor (R), dan waktu (t) tanpa menyebut tegangan.',
    commonMistake:
      'Lupa menguadratkan kuat arus (menulis I × R × t padahal seharusnya I² × R × t).',
    variables: [
      { symbol: 'W', name: 'Energi kalor/listrik', unit: 'J (Joule)' },
      { symbol: 'I', name: 'Kuat arus listrik', unit: 'A (Ampere)' },
      { symbol: 'R', name: 'Hambatan resistor', unit: 'Ω (Ohm)' },
      { symbol: 't', name: 'Waktu arus mengalir', unit: 's (detik)' },
    ],
    workedExample: {
      question: 'Resistor R = 20 Ω dialiri arus I = 3 A selama 2 menit. Hitung W!',
      steps: [
        'Konversi waktu: t = 2 × 60 = 120 s',
        'Kuadratkan arus: I² = 3² = 9',
        'W = 9 × 20 × 120 = 21.600 J',
      ],
      answer: '21.600 J',
    },
  },
  {
    id: 'f_power_wt',
    title: 'Daya Listrik dari Usaha dan Waktu',
    equation: 'P = W / t',
    tokens: ['P', '=', 'W', '/', 't'],
    distractorTokens: ['×', 'V²', 'R'],
    moduleId: 4,
    topic: 'power_wt',
    whenToUse:
      'Gunakan saat soal menyebutkan besar usaha atau energi (W) dan waktu pemakaian (t).',
    commonMistake:
      'Mengalikan W × t padahal daya adalah energi dibagi waktu (laju energi per detik).',
    variables: [
      { symbol: 'P', name: 'Daya listrik', unit: 'W (Watt)' },
      { symbol: 'W', name: 'Usaha / energi listrik', unit: 'J (Joule)' },
      { symbol: 't', name: 'Waktu', unit: 's (detik)' },
    ],
    workedExample: {
      question: 'Alat listrik melakukan usaha 36.000 J dalam 2 menit. Berapa dayanya?',
      steps: [
        'Konversi waktu: t = 2 × 60 = 120 s',
        'P = 36.000 / 120 = 300 W',
      ],
      answer: '300 W',
    },
  },
  {
    id: 'f_power_v2r',
    title: 'Daya Listrik dari Tegangan dan Hambatan',
    equation: 'P = V² / R',
    tokens: ['P', '=', 'V²', '/', 'R'],
    distractorTokens: ['I²', '×', 't'],
    moduleId: 5,
    topic: 'power_v2r',
    whenToUse:
      'Gunakan ketika diketahui tegangan (V) dan hambatan (R) tanpa informasi kuat arus (I).',
    commonMistake:
      'Lupa menguadratkan tegangan V, atau salah membalik menjadi R / V².',
    variables: [
      { symbol: 'P', name: 'Daya listrik', unit: 'W (Watt)' },
      { symbol: 'V', name: 'Tegangan listrik', unit: 'V (Volt)' },
      { symbol: 'R', name: 'Hambatan listrik', unit: 'Ω (Ohm)' },
    ],
    workedExample: {
      question: 'Resistor R = 484 Ω dipasang pada tegangan V = 220 V. Hitung dayanya!',
      steps: [
        'Kuadratkan tegangan: V² = 220² = 48.400',
        'P = 48.400 / 484 = 100 W',
      ],
      answer: '100 W',
    },
  },
  {
    id: 'f_current_pv',
    title: 'Kuat Arus dari Daya dan Tegangan',
    equation: 'I = P / V',
    tokens: ['I', '=', 'P', '/', 'V'],
    distractorTokens: ['×', 'R', 't'],
    moduleId: 6,
    topic: 'appliance_iron',
    whenToUse:
      'Gunakan untuk mencari kuat arus (I) dari spesifikasi daya (P) dan tegangan (V) peralatan listrik seperti setrika.',
    commonMistake:
      'Membagi tegangan dengan daya (V / P) bukannya daya dibagi tegangan (P / V).',
    variables: [
      { symbol: 'I', name: 'Kuat arus listrik', unit: 'A (Ampere)' },
      { symbol: 'P', name: 'Daya listrik alat', unit: 'W (Watt)' },
      { symbol: 'V', name: 'Tegangan kerja', unit: 'V (Volt)' },
    ],
    workedExample: {
      question: 'Setrika 440 W dipasang pada tegangan 220 V. Berapa kuat arusnya?',
      steps: ['I = P / V = 440 / 220 = 2 A'],
      answer: '2 A',
    },
  },
  {
    id: 'f_energy_pt',
    title: 'Energi Listrik dari Daya dan Waktu',
    equation: 'W = P × t',
    tokens: ['W', '=', 'P', '×', 't'],
    distractorTokens: ['/', 'V', 'R'],
    moduleId: 6,
    topic: 'appliance_iron',
    whenToUse:
      'Gunakan untuk mencari energi harian dalam Joule jika daya alat (P dalam Watt) dan waktu (t dalam detik) diketahui.',
    commonMistake:
      'Menggunakan menit secara langsung padahal satuan Joule memerlukan waktu dalam detik.',
    variables: [
      { symbol: 'W', name: 'Energi listrik', unit: 'J (Joule)' },
      { symbol: 'P', name: 'Daya listrik', unit: 'W (Watt)' },
      { symbol: 't', name: 'Waktu pemakaian', unit: 's (detik)' },
    ],
    workedExample: {
      question: 'Setrika 440 W dipakai 30 menit per hari. Berapa energi hariannya (J)?',
      steps: [
        't = 30 × 60 = 1.800 s',
        'W = 440 × 1.800 = 792.000 J',
      ],
      answer: '792.000 J',
    },
  },
  {
    id: 'f_energy_kwh',
    title: 'Konsumsi Energi Listrik (kWh)',
    equation: 'E(kWh) = P(kW) × t(jam)',
    tokens: ['E(kWh)', '=', 'P(kW)', '×', 't(jam)'],
    distractorTokens: ['t(detik)', '/', '1000'],
    moduleId: 6,
    topic: 'appliance_iron',
    whenToUse:
      'Gunakan untuk menghitung tagihan atau pemakaian energi bulanan rumah tangga dalam satuan kilowatt-hour (kWh).',
    commonMistake:
      'Lupa membagi Watt dengan 1.000 untuk ke kW, atau lupa mengubah menit menjadi jam (÷ 60).',
    variables: [
      { symbol: 'E(kWh)', name: 'Energi listrik', unit: 'kWh' },
      { symbol: 'P(kW)', name: 'Daya dalam kilowatt', unit: 'kW (Watt ÷ 1000)' },
      { symbol: 't(jam)', name: 'Lama pemakaian', unit: 'jam (menit ÷ 60)' },
    ],
    workedExample: {
      question: 'Setrika 440 W dipakai 30 menit/hari selama 30 hari. Berapa energi totalnya (kWh)?',
      steps: [
        '440 W = 0,44 kW; 30 menit = 0,5 jam',
        'Energi 1 hari = 0,44 × 0,5 = 0,22 kWh',
        'Energi 30 hari = 0,22 × 30 = 6,6 kWh',
      ],
      answer: '6,6 kWh',
    },
  },
  {
    id: 'f_neutron',
    title: 'Jumlah Neutron Inti Atom',
    equation: 'N = A − Z',
    tokens: ['N', '=', 'A', '−', 'Z'],
    distractorTokens: ['+', 'e', '2'],
    moduleId: 9,
    topic: 'isotop_isobar_isoton',
    whenToUse:
      'Gunakan untuk menentukan jumlah neutron saat membandingkan atom dalam mencari pasangan isotop, isobar, dan isoton.',
    commonMistake:
      'Tertukar antara nomor massa (A = proton + neutron) dan nomor atom (Z = proton), atau menjumlahkan A + Z.',
    variables: [
      { symbol: 'N', name: 'Jumlah neutron', unit: 'partikel' },
      { symbol: 'A', name: 'Nomor massa', unit: 'proton + neutron' },
      { symbol: 'Z', name: 'Nomor atom', unit: 'jumlah proton' },
    ],
    workedExample: {
      question: 'Unsur Q memiliki Z = 6 dan A = 14. Berapa jumlah neutronnya?',
      steps: ['N = A − Z = 14 − 6 = 8 neutron'],
      answer: '8',
    },
  },
  {
    id: 'f_ion_electrons',
    title: 'Jumlah Elektron pada Ion',
    equation: 'e = Z − muatan ion',
    tokens: ['e', '=', 'Z', '−', 'muatan ion'],
    distractorTokens: ['A', '+', 'N'],
    moduleId: 8,
    topic: 'ion_protons_electrons',
    whenToUse:
      'Gunakan untuk menghitung jumlah elektron dari nomor atom (Z) dan muatan ion bertanda (+ atau −).',
    commonMistake:
      'Menambah elektron saat ion positif (+), padahal ion positif terjadi karena atom MELEPAS elektron (Z − muatan).',
    variables: [
      { symbol: 'e', name: 'Jumlah elektron', unit: 'elektron' },
      { symbol: 'Z', name: 'Nomor atom (= jumlah proton)', unit: 'proton' },
      { symbol: 'muatan ion', name: 'Muatan bertanda (+ atau −)', unit: 'muatan elementer' },
    ],
    workedExample: {
      question: 'Hitung proton & elektron pada Al³⁺ (Z = 13) dan O²⁻ (Z = 8).',
      steps: [
        'Al³⁺: proton = 13, elektron = 13 − (+3) = 10 elektron',
        'O²⁻: proton = 8, elektron = 8 − (−2) = 8 + 2 = 10 elektron',
      ],
      answer: 'Al³⁺ (13p, 10e) & O²⁻ (8p, 10e)',
    },
  },
];

export const IPA_MODULES: IpaModuleMeta[] = [
  {
    id: 1,
    code: 'MODUL 01',
    title: 'Hambatan Kawat (Resistance)',
    subtitle: 'R = ρ × L / A · Resistivitas & Konversi mm² ke m²',
    wing: 'electricity',
    topic: 'resistance',
    description:
      'Pelajari faktor yang memengaruhi hambatan kawat konduktor: hambat jenis bahan, panjang kawat, serta luas penampang beserta konversi mm² menjadi m².',
    requiredXpHint: 0,
    formulaId: 'f_resistance',
    keyPoints: [
      'Hambatan listrik (R) adalah ukuran seberapa besar suatu bahan menghambat aliran arus listrik (satuan SI: Ohm, Ω).',
      'Hambat jenis (ρ) bergantung pada jenis bahan konduktor (contoh tembaga ρ = 1,7 × 10⁻⁸ Ωm lebih kecil daripada nikrom).',
      'Hambatan berbanding lurus dengan panjang kawat (L): semakin panjang kawat, semakin besar hambatannya.',
      'Hambatan berbanding terbalik dengan luas penampang (A): semakin tebal/luas kawat, semakin kecil hambatannya.',
      'Konversi wajib satuan luas: 1 mm² = 10⁻⁶ m², jadi A (mm²) dikalikan 10⁻⁶ untuk menjadi m².',
    ],
    unitConversions: ['1 mm² = 1 × 10⁻⁶ m²', '0,5 mm² = 0,5 × 10⁻⁶ m² = 5 × 10⁻⁷ m²'],
    commonMistakes: [
      'Memasukkan angka mm² langsung ke rumus tanpa mengali 10⁻⁶.',
      'Mengira kawat lebih tebal memiliki hambatan lebih besar.',
    ],
    workedExample: {
      title: 'Soal Ujian 1: Hambatan Kawat Tembaga',
      given: ['Panjang L = 20 m', 'Luas penampang A = 0,5 mm²', 'Hambat jenis ρ = 1,7 × 10⁻⁸ Ωm'],
      steps: [
        'Ubah satuan luas ke SI: A = 0,5 × 10⁻⁶ m²',
        'Masukkan ke rumus R = ρ × L / A = (1,7 × 10⁻⁸ × 20) / (0,5 × 10⁻⁶)',
        'Sederhanakan: (3,4 × 10⁻⁷) / (5 × 10⁻⁷) = 0,68 Ω',
      ],
      result: '0,68 Ω',
    },
    activities: [
      { id: 'm1_lab', label: 'Eksperimen Lab Hambatan Kawat' },
      { id: 'm1_calc', label: 'Latihan Bertahap Konversi & Rumus' },
      { id: 'm1_boss', label: 'Uji Kompetensi Soal 1' },
    ],
  },
  {
    id: 2,
    code: 'MODUL 02',
    title: 'Energi Listrik (V × I × t)',
    subtitle: 'W = V × I × t · Konversi Menit ke Detik & Joule',
    wing: 'electricity',
    topic: 'energy_vit',
    description:
      'Pahami konsep energi listrik sebagai hasil perkalian tegangan, kuat arus, dan waktu pemakaian dalam satuan SI Joule.',
    requiredXpHint: 0,
    formulaId: 'f_energy_vit',
    keyPoints: [
      'Energi listrik (W) adalah jumlah energi yang digunakan atau dipindahkan oleh arus listrik dalam satuan Joule (J).',
      'Tegangan (V) mendorong muatan dan arus (I) menyatakan laju muatan; hasil kali V × I merupakan daya sesaat (P).',
      'Karena energi = daya × waktu, maka W = P × t = V × I × t.',
      'Waktu harus dinyatakan dalam sekon/detik (s): 1 menit = 60 detik.',
    ],
    unitConversions: ['1 menit = 60 detik', '5 menit = 5 × 60 = 300 detik', '1 kJ = 1.000 J'],
    commonMistakes: [
      'Mengalikan t = 5 langsung tanpa diubah ke 300 detik.',
      'Tertukar antara satuan Joule (energi) dan Watt (daya).',
    ],
    workedExample: {
      title: 'Soal Ujian 2: Energi Alat Listrik',
      given: ['Tegangan V = 220 V', 'Kuat arus I = 2 A', 'Waktu t = 5 menit'],
      steps: [
        'Ubah waktu ke detik: t = 5 × 60 = 300 s',
        'Hitung energi: W = V × I × t = 220 × 2 × 300',
        'Diperoleh W = 132.000 J (atau 132 kJ)',
      ],
      result: '132.000 J',
    },
    activities: [
      { id: 'm2_lab', label: 'Simulator Meteran Energi Listrik' },
      { id: 'm2_calc', label: 'Latihan Bertahap Energi V·I·t' },
      { id: 'm2_boss', label: 'Uji Kompetensi Soal 2' },
    ],
  },
  {
    id: 3,
    code: 'MODUL 03',
    title: 'Energi Listrik pada Resistor',
    subtitle: 'W = I² × R × t · Pemanasan Joule',
    wing: 'electricity',
    topic: 'energy_resistor',
    description:
      'Telusuri bagaimana arus listrik yang melewati resistor diubah menjadi energi panas (efek Joule) dan mengapa arus berkuadrat sangat berpengaruh.',
    requiredXpHint: 60,
    formulaId: 'f_energy_resistor',
    keyPoints: [
      'Ketika arus mengalir melalui hambatan R, tumbukan elektron menghasilkan energi panas (efek pemanasan Joule).',
      'Dari Hukum Ohm (V = I × R) yang disubstitusikan ke W = V × I × t, diperoleh W = I² × R × t.',
      'Energi sebanding dengan kuadrat arus (I²): jika arus menjadi 2× lipat, energi melonjak 4× lipat!',
      'Energi juga berbanding lurus dengan besar hambatan R dan lama waktu arus mengalir t (detik).',
    ],
    unitConversions: ['2 menit = 2 × 60 = 120 detik'],
    commonMistakes: [
      'Lupa menguadratkan I (menghitung 3 × 20 × 120 bukan 3² × 20 × 120).',
      'Lupa mengubah menit menjadi detik.',
    ],
    workedExample: {
      title: 'Soal Ujian 3: Energi Disipasi Resistor',
      given: ['Hambatan R = 20 Ω', 'Kuat arus I = 3 A', 'Waktu t = 2 menit'],
      steps: [
        'Ubah waktu: t = 2 × 60 = 120 s',
        'Kuadratkan arus: I² = 3² = 9',
        'W = 9 × 20 × 120 = 21.600 J',
      ],
      result: '21.600 J',
    },
    activities: [
      { id: 'm3_lab', label: 'Eksperimen Pemanasan Resistor' },
      { id: 'm3_calc', label: 'Latihan Bertahap W = I²Rt' },
      { id: 'm3_boss', label: 'Uji Kompetensi Soal 3' },
    ],
  },
  {
    id: 4,
    code: 'MODUL 04',
    title: 'Daya dari Usaha & Waktu',
    subtitle: 'P = W / t · Perbedaan Usaha dan Daya',
    wing: 'electricity',
    topic: 'power_wt',
    description:
      'Bedakan dengan tegas antara total usaha/energi (Joule) dengan daya sebagai laju penggunaan energi per detik (Watt).',
    requiredXpHint: 110,
    formulaId: 'f_power_wt',
    keyPoints: [
      'Daya listrik (P) adalah besar usaha atau energi listrik yang dilakukan/dikonsumsi setiap satu detik.',
      'Satuan SI daya adalah Watt (W), di mana 1 Watt = 1 Joule/detik.',
      'Energi (W) menyatakan jumlah total energi, sedangkan daya (P) menyatakan seberapa cepat energi digunakan.',
      'Jika dua alat melakukan usaha yang sama, alat yang selesai lebih cepat memiliki daya lebih besar.',
    ],
    unitConversions: ['2 menit = 120 detik', '1 W = 1 J/s'],
    commonMistakes: [
      'Mengalikan W dan t padahal harus dibagi (P = W / t).',
      'Membagi 36.000 dengan 2 menit langsung sehingga keliru memperoleh 18.000.',
    ],
    workedExample: {
      title: 'Soal Ujian 4: Daya Listrik dari Usaha',
      given: ['Usaha/Energi W = 36.000 J', 'Waktu t = 2 menit'],
      steps: [
        'Ubah waktu ke detik: t = 2 × 60 = 120 s',
        'Hitung daya: P = W / t = 36.000 / 120 = 300 W',
      ],
      result: '300 W',
    },
    activities: [
      { id: 'm4_lab', label: 'Lab Pengukuran & Perbandingan Daya' },
      { id: 'm4_calc', label: 'Latihan Bertahap P = W / t' },
      { id: 'm4_boss', label: 'Uji Kompetensi Soal 4' },
    ],
  },
  {
    id: 5,
    code: 'MODUL 05',
    title: 'Daya dari Tegangan & Hambatan',
    subtitle: 'P = V² / R · Rating Tegangan Peralatan',
    wing: 'electricity',
    topic: 'power_v2r',
    description:
      'Pelajari hubungan kuadratik daya terhadap tegangan serta hubungan terbalik terhadap hambatan agar tepat memilih rumus daya.',
    requiredXpHint: 160,
    formulaId: 'f_power_v2r',
    keyPoints: [
      'Dengan menggabungkan P = V × I dan I = V / R, didapatkan rumus daya P = V² / R.',
      'Pada hambatan tetap, daya berbanding lurus dengan kuadrat tegangan (V²).',
      'Pada tegangan sumber tetap (misal PLN 220 V), alat berhambatan lebih kecil menghasilkan daya lebih besar.',
      'Memilih rumus daya yang tepat: gunakan P = W/t jika diketahui usaha & waktu, P = V·I jika ada V & I, dan P = V²/R jika ada V & R.',
    ],
    unitConversions: ['220² = 48.400 V²'],
    commonMistakes: [
      'Lupa menguadratkan V (menulis 220 / 484).',
      'Salah memilih rumus ketika hanya tegangan dan hambatan yang diketahui.',
    ],
    workedExample: {
      title: 'Soal Ujian 5: Daya Resistor pada 220 V',
      given: ['Hambatan R = 484 Ω', 'Tegangan V = 220 V'],
      steps: [
        'Kuadratkan tegangan: 220² = 48.400',
        'P = V² / R = 48.400 / 484 = 100 W',
      ],
      result: '100 W',
    },
    activities: [
      { id: 'm5_lab', label: 'Eksperimen Tegangan vs Hambatan' },
      { id: 'm5_calc', label: 'Latihan Bertahap P = V² / R' },
      { id: 'm5_boss', label: 'Uji Kompetensi Soal 5' },
    ],
  },
  {
    id: 6,
    code: 'MODUL 06',
    title: 'Penerapan Listrik pada Setrika',
    subtitle: 'I = P/V · W = P×t · E(kWh) = P(kW) × t(jam)',
    wing: 'electricity',
    topic: 'appliance_iron',
    description:
      'Gabungkan konsep daya, kuat arus, energi harian dalam Joule, dan perhitungan konsumsi energi bulanan dalam kilowatt-hour (kWh).',
    requiredXpHint: 210,
    formulaId: 'f_energy_kwh',
    keyPoints: [
      'Kuat arus kerja alat listrik dihitung dengan I = P / V.',
      'Energi harian dalam Joule dihitung memakai W = P(Watt) × t(detik).',
      'Untuk meteran listrik PLN (kWh): ubah daya ke kW (÷ 1.000) dan waktu ke jam (÷ 60 menit).',
      'Energi 30 hari = energi harian (kWh) × 30 hari.',
    ],
    unitConversions: [
      '440 W = 440 ÷ 1.000 = 0,44 kW',
      '30 menit = 30 ÷ 60 = 0,5 jam',
      '30 menit = 30 × 60 = 1.800 detik',
    ],
    commonMistakes: [
      'Memakai Watt (440) bukan kW (0,44) saat menghitung kWh.',
      'Lupa mengalikan 30 hari untuk konsumsi bulanan.',
    ],
    workedExample: {
      title: 'Soal Ujian 6: Analisis Setrika Listrik',
      given: ['Daya P = 440 W', 'Tegangan V = 220 V', 'Pemakaian = 30 menit/hari selama 30 hari'],
      steps: [
        'a. Kuat arus: I = 440 / 220 = 2 A',
        'b. Energi/hari (J): W = 440 × (30 × 60) = 440 × 1.800 = 792.000 J',
        'c. Energi 30 hari (kWh): 0,44 kW × 0,5 jam = 0,22 kWh/hari → 0,22 × 30 = 6,6 kWh',
      ],
      result: '2 A · 792.000 J · 6,6 kWh',
    },
    activities: [
      { id: 'm6_lab', label: 'Simulator Manajemen Alat Rumah Tangga' },
      { id: 'm6_calc', label: 'Latihan Multi-Langkah Setrika & kWh' },
      { id: 'm6_boss', label: 'Uji Kompetensi Soal 6' },
    ],
  },
  {
    id: 7,
    code: 'MODUL 07',
    title: 'Atom, Molekul, dan Ion',
    subtitle: 'Partikel Materi · Kation (+) dan Anion (−)',
    wing: 'matter',
    topic: 'atom_mol_ion',
    description:
      'Kenali perbedaan mendasar antara atom tunggal netral, molekul yang terbentuk dari ikatan atom, dan ion bermuatan listrik.',
    requiredXpHint: 260,
    keyPoints: [
      'Atom adalah partikel terkecil penyusun suatu unsur yang bersifat netral (contoh: He, Ne, Fe).',
      'Molekul adalah gabungan dua atau lebih atom yang berikatan secara kimia, baik sejenis (molekul unsur: O₂) maupun berbeda jenis (molekul senyawa: H₂O).',
      'Ion adalah atom atau gugus atom yang bermuatan listrik karena melepas atau menerima elektron.',
      'Ion positif (kation, contoh Na⁺) terbentuk saat atom melepas elektron; ion negatif (anion, contoh Cl⁻) terbentuk saat atom menerima elektron.',
    ],
    unitConversions: ['Atom netral: muatan = 0', 'Kation (+): elektron berkurang', 'Anion (−): elektron bertambah'],
    commonMistakes: [
      'Mengira O₂ adalah atom karena hanya terdiri dari oksigen (sebenarnya molekul unsur karena ada 2 atom O berikatan).',
      'Tertukar antara kation (+) dan anion (−).',
    ],
    workedExample: {
      title: 'Soal Ujian 7: Klasifikasi Partikel Materi',
      given: ['Simbol: He, O₂, H₂O, Na⁺, Cl⁻'],
      steps: [
        'He hanya satu atom tunggal tak bermuatan → Atom',
        'O₂ (dua atom O berikatan) & H₂O (gabungan H dan O) → Molekul',
        'Na⁺ (bermuatan +1) & Cl⁻ (bermuatan −1) → Ion',
      ],
      result: 'He=Atom · O₂,H₂O=Molekul · Na⁺,Cl⁻=Ion',
    },
    activities: [
      { id: 'm7_lab', label: 'Lab Klasifikasi & Model Inti Atom' },
      { id: 'm7_calc', label: 'Tantangan Klasifikasi Simbol Kimia' },
      { id: 'm7_boss', label: 'Uji Kompetensi Soal 7' },
    ],
  },
  {
    id: 8,
    code: 'MODUL 08',
    title: 'Proton dan Elektron pada Ion',
    subtitle: 'Z = Proton · e = Z − muatan ion',
    wing: 'matter',
    topic: 'ion_protons_electrons',
    description:
      'Kuasai cara menentukan jumlah proton dan elektron pada atom netral maupun ion positif dan ion negatif menggunakan muatan bertanda.',
    requiredXpHint: 310,
    formulaId: 'f_ion_electrons',
    keyPoints: [
      'Nomor atom (Z) selalu sama dengan jumlah proton di inti atom. Mengubah elektron TIDAK mengubah jumlah proton!',
      'Pada atom netral, jumlah elektron sama dengan jumlah proton (e = Z).',
      'Rumus universal ion menggunakan muatan bertanda: jumlah elektron = Z − muatan ion.',
      'Ion positif (+n) berarti atom kehilangan n elektron; ion negatif (−n) berarti atom mendapat tambahan n elektron.',
    ],
    unitConversions: [
      'Al³⁺ (Z=13): p = 13, e = 13 − (+3) = 10',
      'O²⁻ (Z=8): p = 8, e = 8 − (−2) = 10',
    ],
    commonMistakes: [
      'Menambah elektron pada ion positif (menghitung Al³⁺ menjadi 13 + 3 = 16 elektron — SALAH).',
      'Mengurangi proton ketika atom berubah menjadi ion.',
    ],
    workedExample: {
      title: 'Soal Ujian 8: Proton & Elektron Al³⁺ dan O²⁻',
      given: ['Al³⁺ dengan nomor atom Z = 13', 'O²⁻ dengan nomor atom Z = 8'],
      steps: [
        'Al³⁺: proton = Z = 13; elektron = 13 − 3 = 10',
        'O²⁻: proton = Z = 8; elektron = 8 − (−2) = 8 + 2 = 10',
      ],
      result: 'Al³⁺ (13p, 10e) & O²⁻ (8p, 10e)',
    },
    activities: [
      { id: 'm8_lab', label: 'Simulator Transformasi Ion' },
      { id: 'm8_calc', label: 'Latihan Hitung Proton & Elektron' },
      { id: 'm8_boss', label: 'Uji Kompetensi Soal 8' },
    ],
  },
  {
    id: 9,
    code: 'MODUL 09',
    title: 'Isotop, Isobar, dan Isoton',
    subtitle: 'N = A − Z · Hubungan Inti Atom',
    wing: 'matter',
    topic: 'isotop_isobar_isoton',
    description:
      'Hitung jumlah neutron dari nomor massa dan nomor atom, lalu deteksi pasangan isotop, isobar, dan isoton antar nuklida.',
    requiredXpHint: 360,
    formulaId: 'f_neutron',
    keyPoints: [
      'Nomor atom (Z) = jumlah proton; Nomor massa (A) = proton + neutron; Jumlah neutron (N) = A − Z.',
      'ISOTOP: Atom-atom dengan nomor atom (Z / proton) SAMA, tetapi nomor massa (A) berbeda.',
      'ISOBAR: Atom-atom dengan nomor massa (A) SAMA, tetapi nomor atom (Z) berbeda.',
      'ISOTON: Atom-atom dengan jumlah neutron (N) SAMA, tetapi nomor atom (Z) berbeda.',
    ],
    unitConversions: ['Tip hafalan: isoTOP (Z/Proton sama) · isoBAR (Atas/A sama) · isoTON (NeutroN sama)'],
    commonMistakes: [
      'Lupa menghitung N = A − Z terlebih dahulu sebelum mencari isoton.',
      'Tertukar antara definisi isobar (A sama) dan isoton (N sama).',
    ],
    workedExample: {
      title: 'Soal Ujian 9: Analisis P, Q, R, dan S',
      given: [
        'P (Z=6, A=12) → N = 6',
        'Q (Z=6, A=14) → N = 8',
        'R (Z=7, A=14) → N = 7',
        'S (Z=8, A=16) → N = 8',
      ],
      steps: [
        'Z sama (6) & A beda → Isotop = P dan Q',
        'A sama (14) & Z beda → Isobar = Q dan R',
        'N sama (8) & Z beda → Isoton = Q dan S',
      ],
      result: 'Isotop: P & Q · Isobar: Q & R · Isoton: Q & S',
    },
    activities: [
      { id: 'm9_lab', label: 'Detektor Hubungan Atomik' },
      { id: 'm9_calc', label: 'Latihan Hitung N & Pasangan Nuklida' },
      { id: 'm9_boss', label: 'Uji Kompetensi Soal 9' },
    ],
  },
  {
    id: 10,
    code: 'MODUL 10',
    title: 'Zat Adiktif & Psikotropika',
    subtitle: 'Kesadaran Kesehatan, Dampak & Pencegahan',
    wing: 'matter',
    topic: 'addictive_psychotropic',
    description:
      'Pahami perbedaan zat adiktif dan psikotropika, cara kerjanya terhadap sistem saraf pusat, dampak penyalahgunaan, serta alasan pengawasan dan pencegahan.',
    requiredXpHint: 420,
    keyPoints: [
      'Zat adiktif adalah zat/bahan yang dapat menyebabkan ketergantungan (adiksi) baik secara fisik maupun psikologis bagi penggunanya.',
      'Psikotropika adalah zat atau obat yang memengaruhi sistem saraf pusat sehingga dapat mengubah aktivitas mental, pikiran, perasaan, dan perilaku.',
      'Dampak penyalahgunaan meliputi gangguan kesehatan fisik (organ vital), gangguan mental/kognitif, ketergantungan berat, masalah keluarga/sosial, hingga terganggunya prestasi belajar.',
      'Pengawasan medis dan hukum mutlak diperlukan karena penggunaan tanpa indikasi medis yang tepat berisiko menimbulkan kecanduan, keracunan, dan kerusakan saraf.',
      'Pencegahan dimulai dari edukasi yang benar, lingkungan pergaulan yang sehat, aktivitas positif, serta berkonsultasi dengan orang dewasa tepercaya atau tenaga medis bila menghadapi masalah.',
    ],
    unitConversions: ['Fokus Ujian: Definisi · 2 Dampak · Alasan Pengawasan · Upaya Pencegahan'],
    commonMistakes: [
      'Menyamakan semua zat adiktif dengan psikotropika tanpa membedakan efek pada sistem saraf pusat vs sifat ketergantungan.',
      'Menjawab dampak hanya satu hal padahal soal meminta dua dampak.',
    ],
    workedExample: {
      title: 'Soal Ujian 10: Pemahaman Bacaan Zat Adiktif & Psikotropika',
      given: ['Bacaan edukatif mengenai zat adiktif, psikotropika, dampak, dan pengawasannya.'],
      steps: [
        'a. Zat adiktif: zat yang menimbulkan ketergantungan/adiksi.',
        'b. Psikotropika: zat yang memengaruhi sistem saraf pusat & mengubah aktivitas mental serta perilaku.',
        'c. Dua dampak: gangguan kesehatan fisik/mental dan ketergantungan (atau masalah sosial/sekolah).',
        'd. Wajib diawasi: mencegah penyalahgunaan, kecanduan, dan bahaya kesehatan tanpa indikasi medis.',
        'e. Pencegahan: edukasi bahaya zat, memilih lingkungan pergaulan sehat, atau meminta bimbingan orang dewasa/profesional.',
      ],
      result: 'Jawaban Lengkap a–e Sesuai Konsep Medis & Hukum',
    },
    activities: [
      { id: 'm10_lab', label: 'Misi Kesadaran Kesehatan & Pencegahan' },
      { id: 'm10_calc', label: 'Latihan Analisis Skenario & Konsep' },
      { id: 'm10_boss', label: 'Uji Kompetensi Soal 10' },
    ],
  },
];

export const IPA_ACHIEVEMENTS: IpaAchievementDef[] = [
  {
    id: 'ipa_resistance_eng',
    title: 'Resistance Engineer',
    description: 'Kuasai hukum hambatan kawat (R = ρL/A) dan konversi mm² → m² pada Modul 1.',
    category: 'electricity',
    xpReward: 40,
    coinReward: 25,
  },
  {
    id: 'ipa_energy_master',
    title: 'Energy Master',
    description: 'Selesaikan simulasi energi listrik (W = VIt & W = I²Rt) pada Modul 2 dan 3.',
    category: 'electricity',
    xpReward: 50,
    coinReward: 30,
  },
  {
    id: 'ipa_power_spec',
    title: 'Power Specialist',
    description: 'Kuasai perhitungan daya P = W/t, P = V²/R, serta konsumsi kWh setrika listrik.',
    category: 'electricity',
    xpReward: 60,
    coinReward: 35,
  },
  {
    id: 'ipa_atomic_exp',
    title: 'Atomic Explorer',
    description: 'Klasifikasikan atom, molekul, dan ion dengan tepat di Modul 7.',
    category: 'matter',
    xpReward: 45,
    coinReward: 25,
  },
  {
    id: 'ipa_ion_inv',
    title: 'Ion Investigator',
    description: 'Hitung proton & elektron kation dan anion secara akurat di Modul 8.',
    category: 'matter',
    xpReward: 50,
    coinReward: 30,
  },
  {
    id: 'ipa_nuclear_exp',
    title: 'Nuclear Relationship Expert',
    description: 'Identifikasi pasangan Isotop, Isobar, dan Isoton tanpa kesalahan di Modul 9.',
    category: 'matter',
    xpReward: 55,
    coinReward: 35,
  },
  {
    id: 'ipa_awareness_champ',
    title: 'Science Awareness Champion',
    description: 'Selesaikan Misi Kesadaran Zat Adiktif & Psikotropika di Modul 10.',
    category: 'matter',
    xpReward: 50,
    coinReward: 30,
  },
  {
    id: 'ipa_formula_arch',
    title: 'Formula Architect',
    description: 'Rakit dan kuasai seluruh 10 rumus penting di Formula Workshop.',
    category: 'mastery',
    xpReward: 70,
    coinReward: 45,
  },
  {
    id: 'ipa_escape_solver',
    title: 'Lab Escape Specialist',
    description: 'Buka keempat ruang di IPA Science Escape Room.',
    category: 'mastery',
    xpReward: 80,
    coinReward: 50,
  },
  {
    id: 'ipa_exam_ace',
    title: 'IPA Kelas IX Exam Ace',
    description: 'Raih nilai 85% atau lebih pada Ujian Akhir IPA 10 Bagian.',
    category: 'mastery',
    xpReward: 150,
    coinReward: 90,
  },
];

export interface DynamicCalcProblem {
  id: string;
  moduleId: IpaModuleId;
  topic: IpaTopicKey;
  prompt: string;
  formulaId: string;
  conversionLabel?: string;
  expectedConversion?: number;
  conversionHint?: string;
  expectedFinal: number;
  expectedUnit: string;
  formulaHint: string;
  arithmeticHint: string;
}

export function generateDynamicProblemsForModule(moduleId: IpaModuleId): DynamicCalcProblem[] {
  switch (moduleId) {
    case 1:
      return [
        {
          id: 'p1_exam',
          moduleId: 1,
          topic: 'resistance',
          prompt:
            'Sebuah kawat tembaga memiliki panjang L = 20 m, luas penampang A = 0,5 mm², dan hambat jenis ρ = 1,7 × 10⁻⁸ Ωm. Hitung hambatan kawat tersebut!',
          formulaId: 'f_resistance',
          conversionLabel: 'Konversi luas penampang A ke m² (misal 0.5*10^-6)',
          expectedConversion: 0.5e-6,
          conversionHint: 'Ingat: 1 mm² = 10⁻⁶ m², sehingga 0,5 mm² = 0,5 × 10⁻⁶ m².',
          expectedFinal: 0.68,
          expectedUnit: 'ohm',
          formulaHint: 'Gunakan rumus hambatan kawat R = ρ × L / A.',
          arithmeticHint: 'R = (1,7 × 10⁻⁸ × 20) / (0,5 × 10⁻⁶) = 0,68 Ω.',
        },
        {
          id: 'p1_alt',
          moduleId: 1,
          topic: 'resistance',
          prompt:
            'Kawat aluminium panjang L = 10 m, luas penampang A = 0,4 mm², dan hambat jenis ρ = 2,8 × 10⁻⁸ Ωm. Hitung hambatan kawatnya!',
          formulaId: 'f_resistance',
          conversionLabel: 'Konversi luas penampang A ke m²',
          expectedConversion: 0.4e-6,
          conversionHint: 'Kalikan 0,4 mm² dengan 10⁻⁶ untuk mendapat m².',
          expectedFinal: 0.7,
          expectedUnit: 'ohm',
          formulaHint: 'Gunakan R = ρ × L / A.',
          arithmeticHint: 'R = (2,8 × 10⁻⁸ × 10) / (0,4 × 10⁻⁶) = 0,7 Ω.',
        },
      ];
    case 2:
      return [
        {
          id: 'p2_exam',
          moduleId: 2,
          topic: 'energy_vit',
          prompt:
            'Sebuah alat listrik bekerja pada tegangan V = 220 V dengan kuat arus I = 2 A selama 5 menit. Hitung energi listrik yang dikonsumsi!',
          formulaId: 'f_energy_vit',
          conversionLabel: 'Konversi waktu t ke detik (s)',
          expectedConversion: 300,
          conversionHint: '1 menit = 60 detik, maka 5 menit = 5 × 60 detik.',
          expectedFinal: 132000,
          expectedUnit: 'j',
          formulaHint: 'Gunakan W = V × I × t.',
          arithmeticHint: 'W = 220 × 2 × 300 = 132.000 J.',
        },
        {
          id: 'p2_alt',
          moduleId: 2,
          topic: 'energy_vit',
          prompt:
            'Alat listrik dihubungkan ke sumber 110 V dan mengalirkan arus 3 A selama 4 menit. Hitung energi listriknya!',
          formulaId: 'f_energy_vit',
          conversionLabel: 'Konversi waktu t ke detik (s)',
          expectedConversion: 240,
          conversionHint: '4 menit × 60 = 240 detik.',
          expectedFinal: 79200,
          expectedUnit: 'j',
          formulaHint: 'Gunakan W = V × I × t.',
          arithmeticHint: 'W = 110 × 3 × 240 = 79.200 J.',
        },
      ];
    case 3:
      return [
        {
          id: 'p3_exam',
          moduleId: 3,
          topic: 'energy_resistor',
          prompt:
            'Sebuah resistor 20 Ω dialiri arus listrik 3 A selama 2 menit. Hitung energi listrik yang digunakan resistor!',
          formulaId: 'f_energy_resistor',
          conversionLabel: 'Konversi waktu t ke detik (s)',
          expectedConversion: 120,
          conversionHint: '2 menit = 2 × 60 = 120 detik.',
          expectedFinal: 21600,
          expectedUnit: 'j',
          formulaHint: 'Gunakan W = I² × R × t.',
          arithmeticHint: 'Jangan lupa kuadratkan arus: 3² × 20 × 120 = 21.600 J.',
        },
        {
          id: 'p3_alt',
          moduleId: 3,
          topic: 'energy_resistor',
          prompt:
            'Resistor 15 Ω dialiri arus 4 A selama 3 menit. Hitung energi listrik yang terdisipasi!',
          formulaId: 'f_energy_resistor',
          conversionLabel: 'Konversi waktu t ke detik (s)',
          expectedConversion: 180,
          conversionHint: '3 menit = 3 × 60 = 180 detik.',
          expectedFinal: 43200,
          expectedUnit: 'j',
          formulaHint: 'Gunakan W = I² × R × t.',
          arithmeticHint: '4² × 15 × 180 = 16 × 15 × 180 = 43.200 J.',
        },
      ];
    case 4:
      return [
        {
          id: 'p4_exam',
          moduleId: 4,
          topic: 'power_wt',
          prompt:
            'Suatu alat listrik melakukan usaha sebesar 36.000 J dalam waktu 2 menit. Hitung daya listrik alat tersebut!',
          formulaId: 'f_power_wt',
          conversionLabel: 'Konversi waktu t ke detik (s)',
          expectedConversion: 120,
          conversionHint: '2 menit = 2 × 60 = 120 detik.',
          expectedFinal: 300,
          expectedUnit: 'w',
          formulaHint: 'Gunakan P = W / t.',
          arithmeticHint: 'P = 36.000 / 120 = 300 W.',
        },
        {
          id: 'p4_alt',
          moduleId: 4,
          topic: 'power_wt',
          prompt:
            'Sebuah mesin listrik menghasilkan usaha 54.000 J selama 3 menit. Berapa dayanya?',
          formulaId: 'f_power_wt',
          conversionLabel: 'Konversi waktu t ke detik (s)',
          expectedConversion: 180,
          conversionHint: '3 menit = 180 detik.',
          expectedFinal: 300,
          expectedUnit: 'w',
          formulaHint: 'Gunakan P = W / t.',
          arithmeticHint: 'P = 54.000 / 180 = 300 W.',
        },
      ];
    case 5:
      return [
        {
          id: 'p5_exam',
          moduleId: 5,
          topic: 'power_v2r',
          prompt:
            'Sebuah resistor 484 Ω dipasang pada sumber tegangan 220 V. Hitung daya listriknya!',
          formulaId: 'f_power_v2r',
          expectedFinal: 100,
          expectedUnit: 'w',
          formulaHint: 'Karena diketahui V dan R, gunakan P = V² / R.',
          arithmeticHint: 'P = 220² / 484 = 48.400 / 484 = 100 W.',
        },
        {
          id: 'p5_alt',
          moduleId: 5,
          topic: 'power_v2r',
          prompt:
            'Sebuah elemen pemanas memiliki hambatan 121 Ω dan dipasang pada tegangan 220 V. Hitung dayanya!',
          formulaId: 'f_power_v2r',
          expectedFinal: 400,
          expectedUnit: 'w',
          formulaHint: 'Gunakan P = V² / R.',
          arithmeticHint: 'P = 220² / 121 = 48.400 / 121 = 400 W.',
        },
      ];
    case 6:
    default:
      return [
        {
          id: 'p6_current',
          moduleId: 6,
          topic: 'appliance_iron',
          prompt:
            'Setrika listrik 440 W dihubungkan pada tegangan 220 V. Langkah A: Hitung kuat arus listrik setrika!',
          formulaId: 'f_current_pv',
          expectedFinal: 2,
          expectedUnit: 'a',
          formulaHint: 'Gunakan I = P / V.',
          arithmeticHint: 'I = 440 / 220 = 2 A.',
        },
        {
          id: 'p6_daily_j',
          moduleId: 6,
          topic: 'appliance_iron',
          prompt:
            'Setrika 440 W dipakai selama 30 menit setiap hari. Langkah B: Hitung energi harian dalam Joule!',
          formulaId: 'f_energy_pt',
          conversionLabel: 'Konversi 30 menit ke detik (s)',
          expectedConversion: 1800,
          conversionHint: '30 menit × 60 = 1.800 detik.',
          expectedFinal: 792000,
          expectedUnit: 'j',
          formulaHint: 'Gunakan W = P × t.',
          arithmeticHint: 'W = 440 × 1.800 = 792.000 J.',
        },
        {
          id: 'p6_month_kwh',
          moduleId: 6,
          topic: 'appliance_iron',
          prompt:
            'Setrika 440 W (0,44 kW) dipakai 30 menit/hari (0,5 jam/hari) selama 30 hari. Langkah C: Hitung total energi dalam kWh!',
          formulaId: 'f_energy_kwh',
          conversionLabel: 'Konversi daya 440 W ke kilowatt (kW)',
          expectedConversion: 0.44,
          conversionHint: '440 W ÷ 1.000 = 0,44 kW.',
          expectedFinal: 6.6,
          expectedUnit: 'kwh',
          formulaHint: 'Gunakan E(kWh) = P(kW) × t(jam) lalu kalikan 30 hari.',
          arithmeticHint: 'Harian = 0,44 × 0,5 = 0,22 kWh. Selama 30 hari = 0,22 × 30 = 6,6 kWh.',
        },
      ];
  }
}
