export interface CardiacStructure {
  id: string;
  name: string;
  shortName: string;
  note: string;
  figureCode?: string;
  n: number;
  I: number; // Intercept in Ln(cm)
  S: number; // Slope vs Ln(BSA)
  SD: number; // Log-domain RMS error
  r: number; // Correlation coefficient
  bonus?: boolean;
  groupId: string;
  echoView: string;
  timing: string;
}

export interface StructureGroup {
  id: string;
  label: string;
  items: CardiacStructure[];
}

export const Z_LEVELS = [-3, -2, -1, 0, 1, 2, 3] as const;

export const BSA_RANGE = {
  min: 0.1,
  max: 2.0,
} as const;

// Daubeney et al. (1999), Table 1D-2: Ln(mean_cm) = I + S * Ln(BSA); SD = log-domain RMS error.
export const STRUCTURE_GROUPS: StructureGroup[] = [
  {
    id: 'right-heart',
    label: 'Right heart & pulmonary arteries',
    items: [
      {
        id: 'tv',
        groupId: 'right-heart',
        name: 'Tricuspid valve',
        shortName: 'Tricuspid valve',
        note: 'annulus (A)',
        figureCode: 'A',
        n: 120,
        I: 1.084,
        S: 0.4945,
        SD: 0.08121,
        r: 0.97,
        echoView: 'Apical 4-chamber (lateral)',
        timing: 'End-diastole, hinge point to hinge point',
      },
      {
        id: 'rvpj',
        groupId: 'right-heart',
        name: 'RV–pulmonic junction',
        shortName: 'RV–pulmonic jxn',
        note: 'RVOT · not figured',
        n: 105,
        I: 0.6367,
        S: 0.5028,
        SD: 0.1143,
        r: 0.95,
        bonus: true,
        echoView: 'Parasternal short-axis / subcostal RVOT',
        timing: 'Mid-systole, hinge point to hinge point',
      },
      {
        id: 'pt',
        groupId: 'right-heart',
        name: 'Pulmonary trunk',
        shortName: 'Pulmonary trunk',
        note: 'main PA (C)',
        figureCode: 'C',
        n: 80,
        I: 0.6067,
        S: 0.4941,
        SD: 0.143,
        r: 0.93,
        echoView: 'Parasternal short-axis (high)',
        timing: 'Mid-systole, internal lumen distal to valve',
      },
      {
        id: 'rpa',
        groupId: 'right-heart',
        name: 'Right pulmonary artery',
        shortName: 'Right PA',
        note: '(D)',
        figureCode: 'D',
        n: 81,
        I: 0.1396,
        S: 0.5495,
        SD: 0.1294,
        r: 0.95,
        echoView: 'Suprasternal / high parasternal short-axis',
        timing: 'Mid-systole, proximal to first lobar branch',
      },
      {
        id: 'lpa',
        groupId: 'right-heart',
        name: 'Left pulmonary artery',
        shortName: 'Left PA',
        note: '(E)',
        figureCode: 'E',
        n: 112,
        I: 0.2024,
        S: 0.6039,
        SD: 0.1446,
        r: 0.94,
        echoView: 'High parasternal short-axis / ductal view',
        timing: 'Mid-systole, proximal to upper-lobe branch',
      },
    ],
  },
  {
    id: 'left-av',
    label: 'Left-sided AV valve',
    items: [
      {
        id: 'mvap',
        groupId: 'left-av',
        name: 'Mitral valve — anteroposterior',
        shortName: 'Mitral valve (AP)',
        note: 'parasternal (F)',
        figureCode: 'F',
        n: 124,
        I: 0.9445,
        S: 0.5022,
        SD: 0.09403,
        r: 0.96,
        echoView: 'Parasternal long-axis (PLAX)',
        timing: 'End-diastole, anterior-to-posterior annulus',
      },
      {
        id: 'mvl',
        groupId: 'left-av',
        name: 'Mitral valve — lateral',
        shortName: 'Mitral valve (Lat)',
        note: '4-chamber (G)',
        figureCode: 'G',
        n: 124,
        I: 0.9651,
        S: 0.4658,
        SD: 0.09167,
        r: 0.96,
        echoView: 'Apical 4-chamber (A4C)',
        timing: 'End-diastole, septal-to-lateral annulus',
      },
    ],
  },
  {
    id: 'aortic-root',
    label: 'Aortic root',
    items: [
      {
        id: 'ao',
        groupId: 'aortic-root',
        name: 'Aortic root',
        shortName: 'Aortic root',
        note: 'LV–aortic junction (H)',
        figureCode: 'H',
        n: 122,
        I: 0.5183,
        S: 0.5347,
        SD: 0.06729,
        r: 0.98,
        echoView: 'Parasternal long-axis (PLAX)',
        timing: 'Mid-systole, aortic valve hinge points',
      },
      {
        id: 'sov',
        groupId: 'aortic-root',
        name: 'Sinuses of Valsalva',
        shortName: 'Sinuses of Valsalva',
        note: '(I)',
        figureCode: 'I',
        n: 122,
        I: 0.7224,
        S: 0.5082,
        SD: 0.07284,
        r: 0.98,
        echoView: 'Parasternal long-axis (PLAX)',
        timing: 'Maximum sinus diameter, inner edge to inner edge',
      },
      {
        id: 'stj',
        groupId: 'aortic-root',
        name: 'Sinutubular junction',
        shortName: 'Sinutubular jxn',
        note: '(J)',
        figureCode: 'J',
        n: 85,
        I: 0.5417,
        S: 0.549,
        SD: 0.08856,
        r: 0.98,
        echoView: 'Parasternal long-axis (PLAX)',
        timing: 'Mid-systole, ridge above sinuses of Valsalva',
      },
    ],
  },
];

export const ALL_STRUCTURES: CardiacStructure[] = STRUCTURE_GROUPS.flatMap((g) => g.items);

export interface PatientPreset {
  id: string;
  label: string;
  weightKg: number;
  heightCm: number;
}

export const PATIENT_PRESETS: PatientPreset[] = [
  { id: 'neonate', label: 'Neonate (3.4 kg)', weightKg: 3.4, heightCm: 50 },
  { id: 'toddler', label: 'Toddler (12.5 kg)', weightKg: 12.5, heightCm: 88 },
  { id: 'child', label: 'School-age (26 kg)', weightKg: 26, heightCm: 128 },
  { id: 'adolescent', label: 'Adolescent (54 kg)', weightKg: 54, heightCm: 164 },
];

/** Du Bois & Du Bois (1916): BSA (m²) = 0.007184 × weight(kg)^0.425 × height(cm)^0.725 */
export function calcDuBoisBSA(weightKg: number, heightCm: number): number {
  if (!(weightKg > 0 && heightCm > 0)) return NaN;
  return 0.007184 * Math.pow(weightKg, 0.425) * Math.pow(heightCm, 0.725);
}

/** Predicted mean diameter in millimeters from Ln(mean_cm) = I + S * Ln(BSA) */
export function calcMeanMm(structure: CardiacStructure, bsa: number): number {
  if (!(bsa > 0)) return NaN;
  return 10 * Math.exp(structure.I + structure.S * Math.log(bsa));
}

/** Expected diameter in millimeters at a given z-score: mean * exp(z * SD) */
export function calcDiameterAtZ(structure: CardiacStructure, bsa: number, z: number): number {
  const mean = calcMeanMm(structure, bsa);
  if (Number.isNaN(mean)) return NaN;
  return mean * Math.exp(z * structure.SD);
}

/** Reverse lookup: z = [Ln(measured_cm) - (I + S * Ln(BSA))] / SD */
export function calcZScore(structure: CardiacStructure, bsa: number, measuredMm: number): number {
  if (!(bsa > 0 && measuredMm > 0)) return NaN;
  return (Math.log(measuredMm / 10) - (structure.I + structure.S * Math.log(bsa))) / structure.SD;
}

/** Standard normal CDF approximation (Abramowitz & Stegun 7.1.26) -> percentile 0..100 */
export function zToPercentile(z: number): number {
  if (Number.isNaN(z)) return NaN;
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t) *
      Math.exp(-x * x);
  return 50 * (1 + sign * y);
}

export type ZBandStatus = 'low' | 'normal' | 'high' | 'empty';

export interface ZClassification {
  status: ZBandStatus;
  shortLabel: string;
  clinicalSummary: string;
}

export function classifyZScore(z: number): ZClassification {
  if (Number.isNaN(z)) {
    return {
      status: 'empty',
      shortLabel: 'Awaiting input',
      clinicalSummary: 'Enter a positive measured diameter in mm to compute its z-score.',
    };
  }
  if (z <= -3) {
    return {
      status: 'low',
      shortLabel: 'Markedly below reference (z ≤ −3)',
      clinicalSummary: 'More than 3 SD below predicted mean (<0.1st percentile). Consider severe hypoplasia.',
    };
  }
  if (z <= -2) {
    return {
      status: 'low',
      shortLabel: 'Below reference (z ≤ −2)',
      clinicalSummary: 'Below the 2.3rd percentile lower reference boundary for this BSA.',
    };
  }
  if (z >= 3) {
    return {
      status: 'high',
      shortLabel: 'Markedly above reference (z ≥ +3)',
      clinicalSummary: 'More than 3 SD above predicted mean (>99.9th percentile). Significant dilation.',
    };
  }
  if (z >= 2) {
    return {
      status: 'high',
      shortLabel: 'Above reference (z ≥ +2)',
      clinicalSummary: 'Above the 97.7th percentile upper reference boundary for this BSA.',
    };
  }
  return {
    status: 'normal',
    shortLabel: 'Within reference (−2 to +2)',
    clinicalSummary: 'Within the expected 95% reference interval for this body surface area.',
  };
}
