export interface ParsedQuantity {
  value: number | null;
  unit: string;
  rawNormalized: string;
}

const SUPERSCRIPT_MAP: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁻': '-',
  '⁺': '+',
};

function replaceSuperscripts(str: string): string {
  return str.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, (ch) => SUPERSCRIPT_MAP[ch] ?? ch);
}

/**
 * Parses Indonesian / international numerical inputs and scientific notation
 * such as "0.68 Ω", "0,68 ohm", "6.8 × 10^-1", "6.8 x 10⁻¹", "132,000 J", "132.000", "1.32e5".
 */
export function parseNumericalInput(raw: string): ParsedQuantity {
  const cleaned = replaceSuperscripts(raw.trim())
    .replace(/×/g, '*')
    .replace(/\u2212/g, '-')
    .replace(/\s+/g, ' ');

  if (!cleaned) {
    return { value: null, unit: '', rawNormalized: '' };
  }

  // Extract trailing unit letters/symbols after the numeric expression
  const unitMatch = cleaned.match(/([a-zA-ZΩωμ²³°/]+)\s*$/);
  let unit = '';
  let numericPart = cleaned;
  // Make sure trailing 'e' isn't stripped if it looks like scientific notation e.g. 1e5 (handled since trailing letters after digits only stripped if not part of e+digits)
  if (unitMatch) {
    const candidateUnit = unitMatch[1];
    // Don't strip 'x' if incomplete, only actual unit tokens
    if (!/^e[+-]?\d+$/i.test(candidateUnit)) {
      unit = candidateUnit;
      numericPart = cleaned.slice(0, unitMatch.index).trim();
    }
  }

  // Normalize multiplication by power of 10: e.g. "6.8 * 10^-1" or "6.8 x 10-1" or "6.8 * 10^(-1)"
  const sciMatch = numericPart.match(
    /^([+-]?[\d.,]+)\s*(?:\*|x)\s*10\s*\^?\s*\(?\s*([+-]?\d+)\s*\)?$/i
  );
  if (sciMatch) {
    const mantissa = parsePlainNumber(sciMatch[1]);
    const exp = Number.parseInt(sciMatch[2], 10);
    if (mantissa !== null && Number.isFinite(exp)) {
      return {
        value: mantissa * Math.pow(10, exp),
        unit: normalizeUnit(unit),
        rawNormalized: cleaned,
      };
    }
  }

  // Pure power of 10 e.g. "10^-6"
  const purePow = numericPart.match(/^10\s*\^?\s*\(?\s*([+-]?\d+)\s*\)?$/);
  if (purePow) {
    const exp = Number.parseInt(purePow[1], 10);
    if (Number.isFinite(exp)) {
      return {
        value: Math.pow(10, exp),
        unit: normalizeUnit(unit),
        rawNormalized: cleaned,
      };
    }
  }

  const plain = parsePlainNumber(numericPart);
  return {
    value: plain,
    unit: normalizeUnit(unit),
    rawNormalized: cleaned,
  };
}

function parsePlainNumber(token: string): number | null {
  const s = token.replace(/\s+/g, '');
  if (!s) return null;

  // Handle standard scientific 'e' notation
  if (/^[+-]?[\d.,]+e[+-]?\d+$/i.test(s)) {
    const normalized = s.replace(',', '.');
    const n = Number(normalized);
    return Number.isFinite(n) ? n : null;
  }

  const hasComma = s.includes(',');
  const hasDot = s.includes('.');

  if (hasComma && hasDot) {
    // Whichever appears last is the decimal separator
    if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
      // Indonesian style: 132.000,5
      const n = Number(s.replace(/\./g, '').replace(',', '.'));
      return Number.isFinite(n) ? n : null;
    } else {
      // US style: 132,000.5
      const n = Number(s.replace(/,/g, ''));
      return Number.isFinite(n) ? n : null;
    }
  }

  if (hasComma) {
    // Check if comma is thousands separator (e.g., 132,000 or 21,600) vs decimal (0,68 or 6,6)
    if (/^[+-]?\d{1,3}(,\d{3})+$/.test(s)) {
      const n = Number(s.replace(/,/g, ''));
      return Number.isFinite(n) ? n : null;
    }
    const n = Number(s.replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }

  if (hasDot) {
    // Check if multiple dots (1.000.000) -> thousands separator
    if (/^[+-]?\d{1,3}(\.\d{3}){2,}$/.test(s)) {
      const n = Number(s.replace(/\./g, ''));
      return Number.isFinite(n) ? n : null;
    }
    // Single dot with 3 digits like 132.000 vs 0.005: parse as float, and caller can check alternate if needed
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  }

  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function normalizeUnit(rawUnit: string): string {
  const u = replaceSuperscripts(rawUnit.trim().toLowerCase());
  if (!u) return '';
  if (u === 'ohm' || u === 'ohms' || u === 'ω' || u === 'Ω') return 'ohm';
  if (u === 'j' || u === 'joule' || u === 'joules') return 'j';
  if (u === 'kj' || u === 'kilojoule') return 'kj';
  if (u === 'w' || u === 'watt' || u === 'watts') return 'w';
  if (u === 'kw' || u === 'kilowatt') return 'kw';
  if (u === 'kwh') return 'kwh';
  if (u === 'a' || u === 'amp' || u === 'ampere') return 'a';
  if (u === 'v' || u === 'volt' || u === 'volts') return 'v';
  if (u === 's' || u === 'sec' || u === 'detik') return 's';
  if (u === 'h' || u === 'jam' || u === 'hr' || u === 'hours') return 'jam';
  if (u === 'm2' || u === 'm^2') return 'm2';
  if (u === 'mm2' || u === 'mm^2') return 'mm2';
  return u;
}

/**
 * Checks whether user's numeric input matches expected value (with support for Indonesian thousand dots like "132.000")
 */
export function doesNumericMatch(rawInput: string, expected: number, toleranceRatio = 0.015): boolean {
  const parsed = parseNumericalInput(rawInput);
  if (parsed.value === null) return false;

  // Handle kJ -> J or kW -> W conversion if user explicitly typed kJ/kW
  let scaledValue = parsed.value;
  if (parsed.unit === 'kj' && expected >= 1000) scaledValue *= 1000;
  if (parsed.unit === 'kw' && expected >= 100) scaledValue *= 1000;

  if (Math.abs(expected) < 1e-12) {
    return Math.abs(scaledValue) < 1e-9;
  }

  const relDiff = Math.abs(scaledValue - expected) / Math.abs(expected);
  if (relDiff <= toleranceRatio) return true;

  // Also accept Indonesian thousand-dot formatting like "132.000" or "21.600" when expected >= 1000
  const strippedNumeric = rawInput.trim().replace(/[^\d.,]/g, '');
  if (expected >= 1000 && /^\d{1,3}(\.\d{3})+$/.test(strippedNumeric)) {
    const asThousands = Number(strippedNumeric.replace(/\./g, ''));
    if (Number.isFinite(asThousands)) {
      return Math.abs(asThousands - expected) / Math.abs(expected) <= toleranceRatio;
    }
  }

  return false;
}

export interface StepValidationInput {
  selectedFormulaId: string;
  expectedFormulaId: string;
  conversionInput?: string;
  expectedConversion?: number;
  conversionHint?: string;
  finalInput: string;
  expectedFinal: number;
  expectedUnit: string;
  selectedUnit: string;
  formulaHint: string;
  arithmeticHint: string;
}

export interface StepValidationResult {
  isValid: boolean;
  failedStep: 'formula' | 'conversion' | 'calculation' | 'unit' | null;
  feedback: string;
}

export function validateStepByStepCalculation(input: StepValidationInput): StepValidationResult {
  // 1. Check formula choice
  if (input.selectedFormulaId !== input.expectedFormulaId) {
    return {
      isValid: false,
      failedStep: 'formula',
      feedback: `Langkah 1 (Pemilihan Rumus) belum tepat. ${input.formulaHint}`,
    };
  }

  // 2. Check conversion step if applicable
  if (input.expectedConversion !== undefined && input.conversionInput !== undefined) {
    if (!doesNumericMatch(input.conversionInput, input.expectedConversion, 0.02)) {
      return {
        isValid: false,
        failedStep: 'conversion',
        feedback: `Langkah 2 (Konversi Satuan) masih keliru. ${input.conversionHint || 'Periksa kembali pengubahan satuan ke SI.'}`,
      };
    }
  }

  // 3. Check final calculation value
  if (!doesNumericMatch(input.finalInput, input.expectedFinal, 0.015)) {
    return {
      isValid: false,
      failedStep: 'calculation',
      feedback: `Langkah 3 (Operasi Matematika) belum sesuai. ${input.arithmeticHint}`,
    };
  }

  // 4. Check unit
  const parsed = parseNumericalInput(input.finalInput);
  const chosenUnit = parsed.unit || normalizeUnit(input.selectedUnit);
  const expectedNorm = normalizeUnit(input.expectedUnit);
  if (chosenUnit !== expectedNorm) {
    return {
      isValid: false,
      failedStep: 'unit',
      feedback: `Angka perhitunganmu sudah benar! Namun satuannya harus sesuai besaran yang dicari (${input.expectedUnit}).`,
    };
  }

  return {
    isValid: true,
    failedStep: null,
    feedback: 'Sempurna! Pemilihan rumus, konversi satuan, hasil perhitungan, dan satuan akhir semuanya tepat.',
  };
}
