import { ZoneMeta } from '../types/game';

export const ZONES: ZoneMeta[] = [
  {
    id: 1,
    code: 'Zone 01',
    title: 'Genetics Database',
    subtitle: '11 Core Terms & Allele Architecture',
    wing: 'genetics',
    topics: ['terminology'],
    description:
      'Master Parental, Gamet, Filial, Alel, Genotipe, Fenotipe, Homozigot, Heterozigot, and the three cross types.',
    activities: [
      { id: 'z1_sort', label: 'Genetics Sorting Game' },
      { id: 'z1_lab', label: 'Genotype Laboratory' },
      { id: 'z1_scanner', label: 'DNA Research Scanner' },
      { id: 'z1_rapid', label: 'Rapid Recognition' },
    ],
    requiredXpHint: 0,
  },
  {
    id: 2,
    code: 'Zone 02',
    title: 'Monohybrid Experiment Lab',
    subtitle: 'Complete Dominance & Watermelon Cross',
    wing: 'genetics',
    topics: ['monohybrid'],
    description:
      'Construct interactive P1 to F2 Punnett squares using semangka lonjong (mm) × semangka bulat (MM) across 60 offspring.',
    activities: [
      { id: 'z2_punnett', label: 'Interactive Punnett Builder' },
      { id: 'z2_sandbox', label: 'Parent Genotype Simulator' },
      { id: 'z2_calc', label: '60-Offspring Calculator' },
    ],
    requiredXpHint: 40,
  },
  {
    id: 3,
    code: 'Zone 03',
    title: 'Intermediate Inheritance Lab',
    subtitle: 'Incomplete Dominance & Rabbit Breeding',
    wing: 'genetics',
    topics: ['intermediate'],
    description:
      'Breed black (RR) and white (rr) rabbits to uncover intermediate heterozygotes and verify the 1 : 2 : 1 ratio.',
    activities: [
      { id: 'z3_rabbit', label: 'Rabbit Breeding Lab' },
      { id: 'z3_compare', label: 'Dominance Comparison Lab' },
      { id: 'z3_predict', label: 'Offspring Prediction Challenge' },
    ],
    requiredXpHint: 90,
  },
  {
    id: 4,
    code: 'Zone 04',
    title: 'Dihybrid Genetics Lab',
    subtitle: 'Two-Trait Inheritance & Cat Backcross',
    wing: 'genetics',
    topics: ['dihybrid_backcross'],
    description:
      'Analyze the F1 × P1 cat backcross (HhBb × HHbb), build gametes, and diagnose genetic calculation errors.',
    activities: [
      { id: 'z4_cat', label: 'Cat Backcross Lab' },
      { id: 'z4_gametes', label: 'Gamete Generator' },
      { id: 'z4_calc', label: 'Probability Calculator' },
      { id: 'z4_mistake', label: 'Mistake Detection' },
    ],
    requiredXpHint: 140,
  },
  {
    id: 5,
    code: 'Zone 05',
    title: 'Advanced Crossbreeding Lab',
    subtitle: '4×4 Punnett Matrix & Guinea Pig 9:3:3:1',
    wing: 'genetics',
    topics: ['dihybrid_advanced'],
    description:
      'Solve AaBb × AaBb for brown/white and short/long-hair guinea pigs, including statistical vs whole-number counts.',
    activities: [
      { id: 'z5_matrix', label: '4×4 Punnett Builder' },
      { id: 'z5_traits', label: 'Trait Combination Lab' },
      { id: 'z5_prob', label: 'Statistical Probability Challenge' },
      { id: 'z5_decode', label: 'Phenotype Decoder & Rarest' },
    ],
    requiredXpHint: 200,
  },
  {
    id: 6,
    code: 'Zone 06',
    title: 'Biotechnology Facility',
    subtitle: 'Food, Agriculture & Microbial Production',
    wing: 'biotech',
    topics: ['biotech_intro', 'biotech_products'],
    description:
      'Operate the bioreactor factory, pair raw materials with exact microorganisms, and compare conventional vs modern biotech.',
    activities: [
      { id: 'z6_factory', label: 'Biotech Production Factory' },
      { id: 'z6_match', label: 'Microorganism Matching' },
      { id: 'z6_compare', label: 'Conventional vs Modern Lab' },
      { id: 'z6_scanner', label: 'Mystery Organism Scanner' },
    ],
    requiredXpHint: 260,
  },
  {
    id: 7,
    code: 'Zone 07',
    title: 'Agricultural Engineering Lab',
    subtitle: 'Tissue Culture, Bt & Panca Usaha Tani',
    wing: 'biotech',
    topics: ['tissue_agriculture'],
    description:
      'Execute sterile Kultur Jaringan stages, inspect Bacillus thuringiensis action, prepare soil, and manage a virtual farm.',
    activities: [
      { id: 'z7_tissue', label: 'Tissue Culture Simulator' },
      { id: 'z7_bt', label: 'Bt Bio-Insecticide Lab' },
      { id: 'z7_farm', label: 'Virtual Farm Management' },
      { id: 'z7_panca', label: 'Five Principles Challenge' },
    ],
    requiredXpHint: 320,
  },
  {
    id: 8,
    code: 'Zone 08',
    title: 'Reproductive Biotechnology Center',
    subtitle: 'Inseminasi Buatan (IUI) & Bayi Tabung (IVF)',
    wing: 'repro',
    topics: ['repro_iui_ivf'],
    description:
      'Simulate IUI and IVF clinical workflows side by side, sequence stages, and distinguish internal vs laboratory fertilization.',
    activities: [
      { id: 'z8_animator', label: 'IUI vs IVF Visual Simulator' },
      { id: 'z8_sequencer', label: 'Stage Ordering Challenge' },
      { id: 'z8_verify', label: 'Clinical Comparison Check' },
    ],
    requiredXpHint: 380,
  },
];

export interface GeneticTermConcept {
  id: string;
  term: string;
  symbol?: string;
  definition: string;
  example: string;
  category: 'generation' | 'allele' | 'trait' | 'zygosity' | 'cross';
}

export const ZONE1_CONCEPTS: GeneticTermConcept[] = [
  {
    id: 'parental',
    term: 'Parental (P)',
    symbol: 'P',
    definition: 'Induk yang disilangkan.',
    example: 'Contoh: Semangka bulat (MM) × semangka lonjong (mm) sebagai induk P1.',
    category: 'generation',
  },
  {
    id: 'gamet',
    term: 'Gamet (G)',
    symbol: 'G',
    definition: 'Sel kelamin yang membawa satu alel dari setiap pasangan gen.',
    example: 'Contoh: Individu Mm menghasilkan gamet M dan m; individu HhBb menghasilkan HB, Hb, hB, hb.',
    category: 'generation',
  },
  {
    id: 'filial',
    term: 'Filial (F)',
    symbol: 'F1 / F2',
    definition: 'Keturunan hasil persilangan.',
    example: 'Contoh: F1 adalah keturunan pertama; F2 adalah keturunan kedua hasil persilangan sesama F1.',
    category: 'generation',
  },
  {
    id: 'alel',
    term: 'Alel',
    symbol: 'M / m',
    definition: 'Bentuk alternatif dari suatu gen.',
    example: 'Contoh: Gen bentuk buah memiliki alel M (bulat) dan alel m (lonjong).',
    category: 'allele',
  },
  {
    id: 'genotipe',
    term: 'Genotipe',
    symbol: 'MM, Mm, mm',
    definition: 'Susunan gen atau alel suatu individu.',
    example: 'Contoh: Susunan huruf alel seperti AA, Aa, aa, atau HhBb (tidak tampak langsung dari luar).',
    category: 'trait',
  },
  {
    id: 'fenotipe',
    term: 'Fenotipe',
    symbol: 'Sifat Tampak',
    definition: 'Sifat yang tampak atau dapat diamati.',
    example: 'Contoh: Buah semangka bulat, bulu kelinci hitam, atau rambut marmot pendek.',
    category: 'trait',
  },
  {
    id: 'homozigot',
    term: 'Homozigot',
    symbol: 'AA / aa',
    definition: 'Sepasang alel yang sama.',
    example: 'Mencakup Homozigot dominan (AA) dan Homozigot resesif (aa).',
    category: 'zygosity',
  },
  {
    id: 'heterozigot',
    term: 'Heterozigot',
    symbol: 'Aa',
    definition: 'Sepasang alel berbeda, misalnya Aa.',
    example: 'Contoh: Mm pada semangka F1 atau Rr pada kelinci intermediet F1.',
    category: 'zygosity',
  },
  {
    id: 'monohibrid_dominan',
    term: 'Persilangan monohibrid dominan',
    symbol: '3 : 1',
    definition: 'Persilangan yang mengamati satu sifat dengan dominansi penuh.',
    example: 'Contoh: Individu Mm tampak bulat penuh karena alel dominan M menutupi alel resesif m.',
    category: 'cross',
  },
  {
    id: 'monohibrid_intermediet',
    term: 'Persilangan monohibrid intermediet',
    symbol: '1 : 2 : 1',
    definition: 'Persilangan satu sifat dengan dominansi tidak sempurna.',
    example: 'Contoh: Kelinci RR (hitam) × rr (putih) menghasilkan Rr dengan fenotipe intermediet (abu-abu).',
    category: 'cross',
  },
  {
    id: 'dihibrid',
    term: 'Persilangan dihibrid',
    symbol: '2 Sifat Beda',
    definition: 'Persilangan yang mengamati dua sifat sekaligus.',
    example: 'Contoh: Warna bulu dan ukuran tubuh pada kucing (HhBb), atau warna bulu dan panjang rambut marmot (AaBb).',
    category: 'cross',
  },
];

export interface ConventionalBiotechEntry {
  id: string;
  product: string;
  mainMaterial: string;
  microorganism: string;
  processNote: string;
  category: 'food';
}

export const CONVENTIONAL_BIOTECH_TABLE: ConventionalBiotechEntry[] = [
  {
    id: 'tempe',
    product: 'Tempe',
    mainMaterial: 'Soybeans (Kedelai)',
    microorganism: 'Rhizopus oligosporus',
    processNote: 'Fungal hyphae bind boiled soybeans into a nutrient-dense cake.',
    category: 'food',
  },
  {
    id: 'oncom',
    product: 'Oncom',
    mainMaterial: 'Peanut press cake (bungkil kacang) or soybean residue (ampas tahu)',
    microorganism: 'Neurospora intermedia / Neurospora species (red oncom); Rhizopus species (black oncom)',
    processNote: 'Fermentation breaks down press cake proteins; strain depends on red vs black oncom.',
    category: 'food',
  },
  {
    id: 'kecap',
    product: 'Kecap (Soy Sauce)',
    mainMaterial: 'Soybeans (Kedelai)',
    microorganism: 'Aspergillus oryzae',
    processNote: 'Koji mold enzymes hydrolyze soybean proteins and starches before brine fermentation.',
    category: 'food',
  },
  {
    id: 'yogurt',
    product: 'Yogurt',
    mainMaterial: 'Milk (Susu)',
    microorganism: 'Lactobacillus bulgaricus and Streptococcus thermophilus',
    processNote: 'Lactic acid bacteria ferment lactose into lactic acid, thickening milk proteins.',
    category: 'food',
  },
  {
    id: 'cheese',
    product: 'Cheese (Keju)',
    mainMaterial: 'Milk (Susu)',
    microorganism: 'Lactic acid bacteria such as Lactococcus lactis; some cheeses also use Penicillium species',
    processNote: 'Acidification and coagulation form curds; ripening molds vary by cheese type.',
    category: 'food',
  },
  {
    id: 'yakult',
    product: 'Yakult',
    mainMaterial: 'Milk (Susu)',
    microorganism: 'Lactobacillus casei strain Shirota',
    processNote: 'Probiotic fermentation producing fermented milk drink.',
    category: 'food',
  },
  {
    id: 'bread',
    product: 'Bread (Roti)',
    mainMaterial: 'Wheat flour (Tepung terigu)',
    microorganism: 'Saccharomyces cerevisiae',
    processNote: 'Yeast respires anaerobically, releasing CO₂ bubbles that make dough rise.',
    category: 'food',
  },
  {
    id: 'nata',
    product: 'Nata de coco',
    mainMaterial: 'Coconut water (Air kelapa)',
    microorganism: 'Komagataeibacter xylinus (formerly Acetobacter xylinum)',
    processNote: 'Bacteria synthesize extracellular bacterial cellulose sheets on coconut water.',
    category: 'food',
  },
];

export interface ModernBiotechEntry {
  id: string;
  product: string;
  organismOrSystem: string;
  functionDesc: string;
  technique: string;
}

export const MODERN_BIOTECH_TABLE: ModernBiotechEntry[] = [
  {
    id: 'insulin',
    product: 'Insulin',
    organismOrSystem: 'Genetically engineered Escherichia coli or yeast',
    functionDesc: 'Produces human insulin for medical treatment (diabetes therapy)',
    technique: 'Recombinant DNA inserts the human insulin gene into bacterial plasmid.',
  },
  {
    id: 'hepatitis_b',
    product: 'Hepatitis B vaccine',
    organismOrSystem: 'Recombinant yeast, commonly Saccharomyces cerevisiae',
    functionDesc: 'Produces hepatitis B surface antigen used in vaccines',
    technique: 'Engineered yeast expresses safe viral surface protein without live virus.',
  },
  {
    id: 'antibiotics',
    product: 'Antibiotics',
    organismOrSystem: 'Various microorganisms, such as Penicillium and Streptomyces',
    functionDesc: 'Produce substances that inhibit or kill susceptible bacteria',
    technique: 'Controlled microbial fermentation and purification (e.g., penicillin from Penicillium).',
  },
];

export const TISSUE_CULTURE_STAGES = [
  {
    step: 1,
    title: 'Preparation & Selection of Explants',
    indonesian: 'Persiapan & Pemilihan Eksplan',
    detail:
      'Select a healthy, actively growing plant part (explant) such as shoot tip, young leaf, or meristem from a superior parent plant.',
  },
  {
    step: 2,
    title: 'Sterilization',
    indonesian: 'Sterilisasi',
    detail:
      'Sterilize tools, laminar airflow cabinet, nutrient medium (autoclave), and the explant surface to eliminate bacteria and fungal spores.',
  },
  {
    step: 3,
    title: 'Planting in Sterile Nutrient Medium',
    indonesian: 'Penanaman Eksplan pada Media Nutrisi Steril',
    detail:
      'Place the sterile explant onto agar medium containing macro/micronutrients, sucrose, vitamins, and growth regulators (auxin & cytokinin).',
  },
  {
    step: 4,
    title: 'Multiplication & Acclimatization',
    indonesian: 'Multiplikasi & Aklimatisasi',
    detail:
      'Callus develops into shoots and roots (plantlets) via totipotency, gets multiplied, then gradually adapts (acclimatizes) to greenhouse soil.',
  },
];

export const PANCA_USAHA_TANI = [
  {
    number: 1,
    title: 'Penggunaan bibit unggul',
    english: 'Superior / High-Yield Seeds',
    category: 'Genetic Quality',
    description: 'Selecting certified, pest-tolerant, high-yield crop varieties.',
  },
  {
    number: 2,
    title: 'Pengolahan tanah yang baik',
    english: 'Proper Soil Tillage',
    category: 'Soil Mechanics',
    description: 'Clearing, loosening, and forming beds or drainage channels for root aeration.',
  },
  {
    number: 3,
    title: 'Pemupukan yang tepat',
    english: 'Balanced Fertilization',
    category: 'Nutrient Supply',
    description: 'Applying the right dose and timing of organic and mineral nutrients.',
  },
  {
    number: 4,
    title: 'Pengendalian hama dan penyakit',
    english: 'Pest & Disease Management',
    category: 'Crop Protection',
    description: 'Controlling pests safely, including biological agents like Bacillus thuringiensis.',
  },
  {
    number: 5,
    title: 'Pengairan atau irigasi yang baik',
    english: 'Effective Irrigation',
    category: 'Water Control',
    description: 'Regulating water supply and drainage so crops neither drought nor waterlog.',
  },
];

export const IVF_STAGES = [
  { step: 1, label: 'Ovarian stimulation', detail: 'Hormone therapy stimulates maturation of multiple eggs in the ovaries.' },
  { step: 2, label: 'Egg retrieval', detail: 'Mature eggs are carefully collected from the ovarian follicles.' },
  { step: 3, label: 'Fertilization in the laboratory', detail: 'Eggs and prepared sperm are combined outside the body in a sterile culture dish.' },
  { step: 4, label: 'Embryo development', detail: 'Fertilized zygotes divide and grow into early-stage embryos in an incubator.' },
  { step: 5, label: 'Embryo transfer to the uterus', detail: 'Selected viable embryo is gently transferred into the mother’s uterus.' },
];

export const IUI_STAGES = [
  { step: 1, label: 'Ovulation tracking / timing', detail: 'Monitor natural or stimulated cycle to pinpoint ovulation.' },
  { step: 2, label: 'Sperm preparation (washing)', detail: 'Semen sample is washed and concentrated to isolate healthy motile sperm.' },
  { step: 3, label: 'Placement into the uterus', detail: 'Prepared sperm is placed directly into the uterus using a thin catheter.' },
  { step: 4, label: 'Fertilization inside the body', detail: 'Sperm swims into the fallopian tube where natural fertilization occurs internally.' },
];
