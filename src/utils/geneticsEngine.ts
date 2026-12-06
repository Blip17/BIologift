// Dynamic Mendelian & Intermediate Genetics Calculation Engine

export interface TraitConfig {
  dominantAllele: string; // e.g., 'M'
  recessiveAllele: string; // e.g., 'm'
  dominantLabel: string; // e.g., 'Bulat'
  recessiveLabel: string; // e.g., 'Lonjong'
  intermediateLabel?: string; // e.g., 'Intermediet (Abu-abu)'
}

export interface PunnettCell {
  rowGamete: string;
  colGamete: string;
  genotype: string;
  phenotype: string;
}

export interface RatioItem {
  label: string;
  count: number;
  simplified: number;
  fraction: string;
  percentage: number;
}

export interface CrossResult {
  parent1: string;
  parent2: string;
  gametes1: string[];
  gametes2: string[];
  grid: PunnettCell[][];
  totalCells: number;
  genotypeCounts: Record<string, number>;
  phenotypeCounts: Record<string, number>;
  genotypeRatios: RatioItem[];
  phenotypeRatios: RatioItem[];
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function gcdArray(nums: number[]): number {
  if (nums.length === 0) return 1;
  return nums.reduce((acc, val) => gcd(acc, val), nums[0]);
}

/**
 * Normalizes a 1-locus genotype pair so dominant uppercase comes first (e.g., 'mM' -> 'Mm').
 */
export function normalizeLocus(a: string, b: string): string {
  const isAUpper = a === a.toUpperCase() && a !== a.toLowerCase();
  const isBUpper = b === b.toUpperCase() && b !== b.toLowerCase();
  if (!isAUpper && isBUpper) return b + a;
  return a + b;
}

/**
 * Combines two gametes (1-locus or 2-locus) into a properly ordered genotype.
 * Example: 'Hb' + 'hB' -> 'HhBb'
 */
export function combineGametes(g1: string, g2: string): string {
  if (g1.length !== g2.length) {
    throw new Error(`Gamete lengths do not match: ${g1} vs ${g2}`);
  }
  let result = '';
  for (let i = 0; i < g1.length; i++) {
    result += normalizeLocus(g1[i], g2[i]);
  }
  return result;
}

/**
 * Dynamically generates unique gametes for a 1-locus (e.g. 'Mm') or 2-locus (e.g. 'HhBb') genotype.
 */
export function generateGametes(genotype: string): string[] {
  const clean = genotype.trim();
  if (clean.length === 2) {
    const a1 = clean[0];
    const a2 = clean[1];
    return a1 === a2 ? [a1] : [a1, a2];
  }
  if (clean.length === 4) {
    const locus1 = clean[0] === clean[1] ? [clean[0]] : [clean[0], clean[1]];
    const locus2 = clean[2] === clean[3] ? [clean[2]] : [clean[2], clean[3]];
    const gametes: string[] = [];
    for (const l1 of locus1) {
      for (const l2 of locus2) {
        const g = l1 + l2;
        if (!gametes.includes(g)) gametes.push(g);
      }
    }
    return gametes;
  }
  return [clean];
}

/**
 * Generates all 4 positional gamete branches (even if repeated) for educational FOIL breakdown.
 */
export function generateFoilBranches(genotype: string): string[] {
  if (genotype.length !== 4) return generateGametes(genotype);
  return [
    genotype[0] + genotype[2],
    genotype[0] + genotype[3],
    genotype[1] + genotype[2],
    genotype[1] + genotype[3],
  ];
}

export function classifyMonohybridGenotype(genotype: string): {
  category: 'Homozigot Dominan' | 'Heterozigot' | 'Homozigot Resesif';
  isDominant: boolean;
  isHeterozygous: boolean;
  isRecessive: boolean;
} {
  const a = genotype[0];
  const b = genotype[1];
  const aUpper = a === a.toUpperCase();
  const bUpper = b === b.toUpperCase();

  if (aUpper && bUpper) {
    return {
      category: 'Homozigot Dominan',
      isDominant: true,
      isHeterozygous: false,
      isRecessive: false,
    };
  }
  if (!aUpper && !bUpper) {
    return {
      category: 'Homozigot Resesif',
      isDominant: false,
      isHeterozygous: false,
      isRecessive: true,
    };
  }
  return {
    category: 'Heterozigot',
    isDominant: false,
    isHeterozygous: true,
    isRecessive: false,
  };
}

export function getMonohybridPhenotype(
  genotype: string,
  mode: 'complete' | 'incomplete',
  trait: TraitConfig
): string {
  const cls = classifyMonohybridGenotype(genotype);
  if (cls.isDominant) return trait.dominantLabel;
  if (cls.isRecessive) return trait.recessiveLabel;
  if (mode === 'incomplete') {
    return trait.intermediateLabel ?? `Intermediet (${trait.dominantLabel}-${trait.recessiveLabel})`;
  }
  return trait.dominantLabel;
}

export function getDihybridPhenotype(
  genotype: string,
  trait1: TraitConfig,
  trait2: TraitConfig
): string {
  const locus1 = genotype.slice(0, 2);
  const locus2 = genotype.slice(2, 4);
  const p1 = getMonohybridPhenotype(locus1, 'complete', trait1);
  const p2 = getMonohybridPhenotype(locus2, 'complete', trait2);
  return `${p1}, ${p2}`;
}

export function computeMonohybridCross(
  parent1: string,
  parent2: string,
  mode: 'complete' | 'incomplete',
  trait: TraitConfig
): CrossResult {
  const gametes1 = generateGametes(parent1);
  const gametes2 = generateGametes(parent2);
  const grid: PunnettCell[][] = [];
  const genotypeCounts: Record<string, number> = {};
  const phenotypeCounts: Record<string, number> = {};

  for (const rG of gametes1) {
    const row: PunnettCell[] = [];
    for (const cG of gametes2) {
      const genotype = combineGametes(rG, cG);
      const phenotype = getMonohybridPhenotype(genotype, mode, trait);
      genotypeCounts[genotype] = (genotypeCounts[genotype] || 0) + 1;
      phenotypeCounts[phenotype] = (phenotypeCounts[phenotype] || 0) + 1;
      row.push({ rowGamete: rG, colGamete: cG, genotype, phenotype });
    }
    grid.push(row);
  }

  const totalCells = gametes1.length * gametes2.length;
  const gDiv = gcdArray(Object.values(genotypeCounts));
  const pDiv = gcdArray(Object.values(phenotypeCounts));

  const genotypeRatios: RatioItem[] = Object.entries(genotypeCounts).map(([label, count]) => ({
    label,
    count,
    simplified: count / gDiv,
    fraction: `${count / gDiv}/${totalCells / gDiv}`,
    percentage: (count / totalCells) * 100,
  }));

  const phenotypeRatios: RatioItem[] = Object.entries(phenotypeCounts).map(([label, count]) => ({
    label,
    count,
    simplified: count / pDiv,
    fraction: `${count / pDiv}/${totalCells / pDiv}`,
    percentage: (count / totalCells) * 100,
  }));

  return {
    parent1,
    parent2,
    gametes1,
    gametes2,
    grid,
    totalCells,
    genotypeCounts,
    phenotypeCounts,
    genotypeRatios,
    phenotypeRatios,
  };
}

export function computeDihybridCross(
  parent1: string,
  parent2: string,
  trait1: TraitConfig,
  trait2: TraitConfig
): CrossResult {
  const gametes1 = generateGametes(parent1);
  const gametes2 = generateGametes(parent2);
  const grid: PunnettCell[][] = [];
  const genotypeCounts: Record<string, number> = {};
  const phenotypeCounts: Record<string, number> = {};

  for (const rG of gametes1) {
    const row: PunnettCell[] = [];
    for (const cG of gametes2) {
      const genotype = combineGametes(rG, cG);
      const phenotype = getDihybridPhenotype(genotype, trait1, trait2);
      genotypeCounts[genotype] = (genotypeCounts[genotype] || 0) + 1;
      phenotypeCounts[phenotype] = (phenotypeCounts[phenotype] || 0) + 1;
      row.push({ rowGamete: rG, colGamete: cG, genotype, phenotype });
    }
    grid.push(row);
  }

  const totalCells = gametes1.length * gametes2.length;
  const gDiv = gcdArray(Object.values(genotypeCounts));
  const pDiv = gcdArray(Object.values(phenotypeCounts));

  const genotypeRatios: RatioItem[] = Object.entries(genotypeCounts).map(([label, count]) => ({
    label,
    count,
    simplified: count / gDiv,
    fraction: `${count / gDiv}/${totalCells / gDiv}`,
    percentage: (count / totalCells) * 100,
  }));

  const phenotypeRatios: RatioItem[] = Object.entries(phenotypeCounts).map(([label, count]) => ({
    label,
    count,
    simplified: count / pDiv,
    fraction: `${count / pDiv}/${totalCells / pDiv}`,
    percentage: (count / totalCells) * 100,
  }));

  return {
    parent1,
    parent2,
    gametes1,
    gametes2,
    grid,
    totalCells,
    genotypeCounts,
    phenotypeCounts,
    genotypeRatios,
    phenotypeRatios,
  };
}

/**
 * Calculates expected offspring count accurately without silently rounding decimals like 0.5.
 */
export function calculateExpectedOffspring(
  totalOffspring: number,
  targetCountInGrid: number,
  totalCells: number
): number {
  if (totalCells === 0) return 0;
  return (targetCountInGrid / totalCells) * totalOffspring;
}
