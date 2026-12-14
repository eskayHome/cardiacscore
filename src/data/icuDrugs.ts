export type AmountUnit = 'ng' | 'mcg' | 'mg' | 'g' | 'mU' | 'U' | 'mmol';
export type UnitFamily = 'm' | 'u' | 'x';

export type DoseUnit =
  | 'mcg/kg/min'
  | 'mcg/kg/hr'
  | 'mg/kg/hr'
  | 'mcg/min'
  | 'mcg/hr'
  | 'mg/min'
  | 'mg/hr'
  | 'U/kg/hr'
  | 'U/hr'
  | 'U/min'
  | 'mU/kg/min'
  | 'mU/kg/hr'
  | 'mmol/kg/hr'
  | 'mmol/hr';

export interface InfusionDrug {
  id: number;
  group: string;
  name: string;
  defaultAmount: number;
  defaultAmountUnit: 'mg' | 'mcg' | 'g' | 'U' | 'mmol';
  defaultVolumeMl: number;
  defaultDoseUnit: DoseUnit;
  usualRange?: [number, number];
  maxDose?: number;
  loadingDose?: [number, AmountUnit, string];
  note?: string;
}

export interface RunningInfusionItem {
  uid: string;
  drugId: number;
  name: string;
  amount: number;
  amountUnit: 'mg' | 'mcg' | 'g' | 'U' | 'mmol';
  volumeMl: number;
  doseUnit: DoseUnit;
  rateMlHr: string;
}

export interface BolusDrug {
  id: number;
  group: string;
  name: string;
  unit: string;
  usualPerKg: [number, number];
  /** Fixed single-dose cap, or [childCap, adultCap] where adult applies at >= 40 kg */
  cap?: number | [number, number];
  defaultStockPerMl: number;
  frequency: string;
  dosesPerDay?: number;
  note?: string;
}

export interface AdultStandardDose {
  id: number;
  group: string;
  name: string;
  doseText: string;
  volumeDoseQty?: number;
  unit?: string;
  stockPerMl?: number;
  schedule: string;
  note?: string;
}

export type DoseStatusCode = 'ok' | 'lo' | 'hiu' | 'hi';

export interface DoseStatus {
  code: DoseStatusCode;
  label: string;
}

export const AMOUNT_FACTORS: Record<AmountUnit, number> = {
  ng: 0.001,
  mcg: 1,
  mg: 1000,
  g: 1e6,
  mU: 0.001,
  U: 1,
  mmol: 1,
};

export const UNIT_FAMILY: Record<'mg' | 'mcg' | 'g' | 'U' | 'mmol', UnitFamily> = {
  mcg: 'm',
  mg: 'm',
  g: 'm',
  U: 'u',
  mmol: 'x',
};

export const FAMILY_AMOUNT_UNITS: Record<UnitFamily, Array<'mg' | 'mcg' | 'g' | 'U' | 'mmol'>> = {
  m: ['mg', 'mcg', 'g'],
  u: ['U'],
  x: ['mmol'],
};

export const FAMILY_DOSE_UNITS: Record<UnitFamily, DoseUnit[]> = {
  m: ['mcg/kg/min', 'mcg/kg/hr', 'mg/kg/hr', 'mcg/min', 'mcg/hr', 'mg/min', 'mg/hr'],
  u: ['U/kg/hr', 'U/hr', 'U/min', 'mU/kg/min', 'mU/kg/hr'],
  x: ['mmol/kg/hr', 'mmol/hr'],
};

export const INFUSION_DRUGS: InfusionDrug[] = [
  { id: 0, group: 'Inotropes & vasopressors', name: 'Adrenaline (epinephrine)', defaultAmount: 4, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mcg/kg/min', usualRange: [0.01, 0.3], maxDose: 1, note: 'Paeds: 0.3 × wt (kg) mg in 50 ml → 1 ml/hr = 0.1 mcg/kg/min.' },
  { id: 1, group: 'Inotropes & vasopressors', name: 'Noradrenaline (norepinephrine)', defaultAmount: 4, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mcg/kg/min', usualRange: [0.01, 0.3], maxDose: 1, note: 'Central line.' },
  { id: 2, group: 'Inotropes & vasopressors', name: 'Dopamine', defaultAmount: 200, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mcg/kg/min', usualRange: [2, 10], maxDose: 20, note: 'Rule of 6: 6 × wt mg in 100 ml → 1 ml/hr = 1 mcg/kg/min.' },
  { id: 3, group: 'Inotropes & vasopressors', name: 'Dobutamine', defaultAmount: 250, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mcg/kg/min', usualRange: [2.5, 10], maxDose: 20 },
  { id: 4, group: 'Inotropes & vasopressors', name: 'Milrinone', defaultAmount: 10, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mcg/kg/min', usualRange: [0.25, 0.75], maxDose: 0.75, loadingDose: [50, 'mcg', '/kg over 10 min (often omitted if hypotensive)'], note: 'Reduce in renal impairment.' },
  { id: 5, group: 'Inotropes & vasopressors', name: 'Levosimendan', defaultAmount: 12.5, defaultAmountUnit: 'mg', defaultVolumeMl: 250, defaultDoseUnit: 'mcg/kg/min', usualRange: [0.05, 0.2], maxDose: 0.2, loadingDose: [6, 'mcg', '/kg over 10 min (6–12; often omitted)'], note: 'Usually run for 24 h.' },
  { id: 6, group: 'Inotropes & vasopressors', name: 'Vasopressin', defaultAmount: 20, defaultAmountUnit: 'U', defaultVolumeMl: 50, defaultDoseUnit: 'U/min', usualRange: [0.01, 0.04], maxDose: 0.06, note: 'Paeds: 0.3–2 mU/kg/min (switch dose unit).' },
  { id: 7, group: 'Inotropes & vasopressors', name: 'Isoprenaline (isoproterenol)', defaultAmount: 1, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mcg/kg/min', usualRange: [0.01, 0.1], maxDose: 0.2, note: 'Adult often 1–10 mcg/min.' },
  { id: 8, group: 'Inotropes & vasopressors', name: 'Phenylephrine', defaultAmount: 10, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mcg/kg/min', usualRange: [0.1, 3] },

  { id: 9, group: 'Vasodilators & antihypertensives', name: 'Nitroglycerin (GTN)', defaultAmount: 50, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mcg/kg/min', usualRange: [0.25, 5], note: 'Adult often 10–200 mcg/min. Non-PVC tubing.' },
  { id: 10, group: 'Vasodilators & antihypertensives', name: 'Sodium nitroprusside', defaultAmount: 50, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mcg/kg/min', usualRange: [0.3, 3], maxDose: 8, note: 'Protect from light. Watch cyanide/thiocyanate at high dose or prolonged use.' },
  { id: 11, group: 'Vasodilators & antihypertensives', name: 'Esmolol', defaultAmount: 500, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mcg/kg/min', usualRange: [50, 300], maxDose: 500, loadingDose: [500, 'mcg', '/kg over 1 min'] },
  { id: 12, group: 'Vasodilators & antihypertensives', name: 'Labetalol', defaultAmount: 250, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mg/min', usualRange: [0.5, 2], note: 'Paeds: 0.25–3 mg/kg/hr.' },
  { id: 13, group: 'Vasodilators & antihypertensives', name: 'Nicardipine', defaultAmount: 10, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mg/hr', usualRange: [2.5, 15], maxDose: 15, note: 'Paeds: 0.5–3 mcg/kg/min.' },
  { id: 14, group: 'Vasodilators & antihypertensives', name: 'Diltiazem', defaultAmount: 50, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mg/hr', usualRange: [5, 15], maxDose: 15 },

  { id: 15, group: 'Antiarrhythmics', name: 'Amiodarone', defaultAmount: 300, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mg/min', usualRange: [0.5, 1], maxDose: 1, loadingDose: [5, 'mg', '/kg over 20–60 min'], note: 'Adult: 1 mg/min × 6 h then 0.5 mg/min. Paeds: 5–15 mcg/kg/min. Central line preferred.' },
  { id: 16, group: 'Antiarrhythmics', name: 'Lignocaine (lidocaine)', defaultAmount: 1000, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mg/min', usualRange: [1, 4], maxDose: 4, loadingDose: [1, 'mg', '/kg IV bolus'], note: 'Paeds: 20–50 mcg/kg/min.' },

  { id: 17, group: 'Sedation & analgesia', name: 'Morphine', defaultAmount: 50, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mcg/kg/hr', usualRange: [10, 40], maxDose: 60 },
  { id: 18, group: 'Sedation & analgesia', name: 'Fentanyl', defaultAmount: 500, defaultAmountUnit: 'mcg', defaultVolumeMl: 50, defaultDoseUnit: 'mcg/kg/hr', usualRange: [0.5, 3], maxDose: 5 },
  { id: 19, group: 'Sedation & analgesia', name: 'Midazolam', defaultAmount: 50, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mg/kg/hr', usualRange: [0.02, 0.1], maxDose: 0.2 },
  { id: 20, group: 'Sedation & analgesia', name: 'Dexmedetomidine', defaultAmount: 200, defaultAmountUnit: 'mcg', defaultVolumeMl: 50, defaultDoseUnit: 'mcg/kg/hr', usualRange: [0.2, 0.7], maxDose: 1.4, note: 'Bradycardia/hypotension; load usually avoided post-cardiac surgery.' },
  { id: 21, group: 'Sedation & analgesia', name: 'Propofol 1%', defaultAmount: 500, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mg/kg/hr', usualRange: [0.5, 4], maxDose: 4, note: 'Avoid >4 mg/kg/hr for >48 h (PRIS); avoid prolonged use in children.' },
  { id: 22, group: 'Sedation & analgesia', name: 'Ketamine', defaultAmount: 500, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mg/kg/hr', usualRange: [0.1, 1], maxDose: 2 },

  { id: 23, group: 'Neuromuscular blockers', name: 'Atracurium', defaultAmount: 250, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mcg/kg/min', usualRange: [4, 12] },
  { id: 24, group: 'Neuromuscular blockers', name: 'Cisatracurium', defaultAmount: 100, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mcg/kg/min', usualRange: [1, 3] },
  { id: 25, group: 'Neuromuscular blockers', name: 'Vecuronium', defaultAmount: 50, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mcg/kg/min', usualRange: [0.8, 1.7] },

  { id: 26, group: 'Anticoagulation & haemostasis', name: 'Heparin (UFH)', defaultAmount: 25000, defaultAmountUnit: 'U', defaultVolumeMl: 50, defaultDoseUnit: 'U/kg/hr', usualRange: [10, 20], maxDose: 28, note: 'Titrate to aPTT / ACT / anti-Xa per protocol. Infants often 20–28 U/kg/hr.' },
  { id: 27, group: 'Anticoagulation & haemostasis', name: 'Bivalirudin', defaultAmount: 250, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mg/kg/hr', usualRange: [0.025, 0.2], note: 'HIT: titrate to aPTT; reduce in renal impairment.' },
  { id: 28, group: 'Anticoagulation & haemostasis', name: 'Tranexamic acid', defaultAmount: 1000, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mg/kg/hr', usualRange: [1, 16], maxDose: 16, note: 'Reduce in renal impairment; high doses linked to seizures.' },

  { id: 29, group: 'Metabolic, renal & other', name: 'Insulin (regular)', defaultAmount: 50, defaultAmountUnit: 'U', defaultVolumeMl: 50, defaultDoseUnit: 'U/hr', usualRange: [0.5, 10], note: 'Per glucose protocol. Paeds: 0.02–0.1 U/kg/hr.' },
  { id: 30, group: 'Metabolic, renal & other', name: 'Furosemide', defaultAmount: 100, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mg/kg/hr', usualRange: [0.1, 0.4], maxDose: 1 },
  { id: 31, group: 'Metabolic, renal & other', name: 'Potassium chloride', defaultAmount: 20, defaultAmountUnit: 'mmol', defaultVolumeMl: 50, defaultDoseUnit: 'mmol/kg/hr', usualRange: [0.1, 0.3], maxDose: 0.5, note: 'Central line, monitored; recheck K⁺ frequently. Adult max usually 20 mmol/hr.' },
  { id: 32, group: 'Metabolic, renal & other', name: 'Calcium chloride 10%', defaultAmount: 1000, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mg/kg/hr', usualRange: [10, 20], note: 'Central line only.' },
  { id: 33, group: 'Metabolic, renal & other', name: 'Octreotide', defaultAmount: 500, defaultAmountUnit: 'mcg', defaultVolumeMl: 50, defaultDoseUnit: 'mcg/kg/hr', usualRange: [1, 4], maxDose: 10, note: 'Used for chylothorax.' },

  { id: 34, group: 'Neonatal', name: 'Alprostadil (PGE1)', defaultAmount: 500, defaultAmountUnit: 'mcg', defaultVolumeMl: 50, defaultDoseUnit: 'mcg/kg/min', usualRange: [0.01, 0.05], maxDose: 0.1, note: 'Apnoea, fever, hypotension. Start 0.05–0.1 to open; maintain at the lowest effective dose.' },

  { id: 35, group: 'Other', name: 'Custom drug', defaultAmount: 100, defaultAmountUnit: 'mg', defaultVolumeMl: 50, defaultDoseUnit: 'mcg/kg/min' },
];

export const INFUSION_GROUPS: string[] = Array.from(
  new Set(INFUSION_DRUGS.map((d) => d.group))
);

export const BOLUS_DRUGS: BolusDrug[] = [
  { id: 0, group: 'Antiarrhythmics', name: 'Adenosine – 1st dose', unit: 'mg', usualPerKg: [0.1, 0.1], cap: 6, defaultStockPerMl: 3, frequency: 'Rapid push + flush via proximal line', note: 'Have defibrillator ready.' },
  { id: 1, group: 'Antiarrhythmics', name: 'Adenosine – 2nd dose', unit: 'mg', usualPerKg: [0.2, 0.2], cap: 12, defaultStockPerMl: 3, frequency: 'Rapid push + flush if no response' },
  { id: 2, group: 'Antiarrhythmics', name: 'Amiodarone – load', unit: 'mg', usualPerKg: [5, 5], cap: 300, defaultStockPerMl: 50, frequency: 'Over 20–60 min if perfusing; push in pulseless VF/VT', note: 'May repeat to 15 mg/kg/day. Adult arrest: 300 mg then 150 mg.' },
  { id: 3, group: 'Antiarrhythmics', name: 'Lignocaine (lidocaine)', unit: 'mg', usualPerKg: [1, 1.5], cap: 100, defaultStockPerMl: 20, frequency: 'IV over 1–2 min; may repeat 0.5–0.75 mg/kg', note: 'Stock 2% = 20 mg/ml.' },
  { id: 4, group: 'Antiarrhythmics', name: 'Esmolol – load', unit: 'mg', usualPerKg: [0.5, 0.5], defaultStockPerMl: 10, frequency: 'Over 1 min, then infusion', note: '0.5 mg/kg = 500 mcg/kg.' },
  { id: 5, group: 'Antiarrhythmics', name: 'Metoprolol', unit: 'mg', usualPerKg: [0.1, 0.1], cap: 5, defaultStockPerMl: 1, frequency: 'Slow IV; adult may repeat q5 min to 15 mg' },
  { id: 6, group: 'Antiarrhythmics', name: 'Procainamide – load', unit: 'mg', usualPerKg: [15, 15], cap: 1000, defaultStockPerMl: 100, frequency: 'Over 30–60 min', note: 'Stop if hypotension or QRS widens >50%. Avoid with amiodarone.' },
  { id: 7, group: 'Antiarrhythmics', name: 'Diltiazem', unit: 'mg', usualPerKg: [0.25, 0.35], defaultStockPerMl: 5, frequency: 'Over 2 min; 0.35 mg/kg after 15 min if needed' },
  { id: 8, group: 'Antiarrhythmics', name: 'Verapamil', unit: 'mg', usualPerKg: [0.1, 0.1], cap: 5, defaultStockPerMl: 2.5, frequency: 'Over 2 min', note: 'Avoid in infants <1 yr, with β-blockers, or in poor LV function.' },
  { id: 9, group: 'Antiarrhythmics', name: 'Magnesium sulphate', unit: 'mg', usualPerKg: [25, 50], cap: 2000, defaultStockPerMl: 500, frequency: 'Over 10–20 min (push in torsades arrest)', note: '50% = 500 mg/ml; dilute before giving.' },
  { id: 10, group: 'Antiarrhythmics', name: 'Atropine', unit: 'mg', usualPerKg: [0.02, 0.02], cap: [0.5, 1], defaultStockPerMl: 0.6, frequency: 'IV push; may repeat once', note: 'Indian ampoule 0.6 mg/ml.' },

  { id: 11, group: 'Resuscitation', name: 'Adrenaline – cardiac arrest', unit: 'mg', usualPerKg: [0.01, 0.01], cap: 1, defaultStockPerMl: 0.1, frequency: 'q3–5 min', note: '1:10,000 = 0.1 mg/ml → 0.1 ml/kg.' },
  { id: 12, group: 'Resuscitation', name: 'Calcium chloride 10%', unit: 'mg', usualPerKg: [10, 20], cap: 1000, defaultStockPerMl: 100, frequency: 'Slow IV, central line preferred' },
  { id: 13, group: 'Resuscitation', name: 'Calcium gluconate 10%', unit: 'mg', usualPerKg: [60, 100], cap: 3000, defaultStockPerMl: 100, frequency: 'Slow IV over 5–10 min' },
  { id: 14, group: 'Resuscitation', name: 'Sodium bicarbonate 8.4%', unit: 'mEq', usualPerKg: [1, 1], cap: 50, defaultStockPerMl: 1, frequency: 'Slow IV; guided by ABG', note: 'Dilute 1:1 (4.2%) in neonates and infants.' },
  { id: 15, group: 'Resuscitation', name: 'Methylene blue 1%', unit: 'mg', usualPerKg: [1, 2], defaultStockPerMl: 10, frequency: 'Over 20–30 min (vasoplegia)', note: 'Avoid with serotonergic drugs and in G6PD deficiency.' },

  { id: 16, group: 'CPB & haemostasis', name: 'Heparin – full CPB', unit: 'U', usualPerKg: [300, 400], defaultStockPerMl: 5000, frequency: 'Before cannulation; target ACT >480 s' },
  { id: 17, group: 'CPB & haemostasis', name: 'Heparin – vascular clamping', unit: 'U', usualPerKg: [70, 100], defaultStockPerMl: 5000, frequency: 'Before cross-clamp; redose by ACT' },
  { id: 18, group: 'CPB & haemostasis', name: 'Tranexamic acid – load', unit: 'mg', usualPerKg: [10, 30], defaultStockPerMl: 100, frequency: 'Over 15–20 min, then infusion' },

  { id: 19, group: 'Analgesia & sedation', name: 'Paracetamol IV', unit: 'mg', usualPerKg: [15, 15], cap: 1000, defaultStockPerMl: 10, frequency: 'q6h', dosesPerDay: 4, note: '<10 kg: 7.5–10 mg/kg. Max 60 mg/kg/day (4 g adult).' },
  { id: 20, group: 'Analgesia & sedation', name: 'Morphine', unit: 'mg', usualPerKg: [0.05, 0.1], defaultStockPerMl: 1, frequency: 'Slow IV, q2–4h PRN', note: 'Stock shown after dilution to 1 mg/ml.' },
  { id: 21, group: 'Analgesia & sedation', name: 'Fentanyl', unit: 'mcg', usualPerKg: [1, 2], defaultStockPerMl: 50, frequency: 'Slow IV, PRN' },
  { id: 22, group: 'Analgesia & sedation', name: 'Midazolam', unit: 'mg', usualPerKg: [0.05, 0.1], defaultStockPerMl: 1, frequency: 'Slow IV, PRN', note: 'Stock shown after dilution to 1 mg/ml.' },
  { id: 23, group: 'Analgesia & sedation', name: 'Ketamine', unit: 'mg', usualPerKg: [1, 2], defaultStockPerMl: 50, frequency: 'Slow IV' },
  { id: 24, group: 'Analgesia & sedation', name: 'Rocuronium', unit: 'mg', usualPerKg: [0.6, 1.2], defaultStockPerMl: 10, frequency: 'IV; 1.2 mg/kg for rapid sequence' },
  { id: 25, group: 'Analgesia & sedation', name: 'Vecuronium', unit: 'mg', usualPerKg: [0.1, 0.1], defaultStockPerMl: 1, frequency: 'IV', note: '10 mg vial in 10 ml.' },
  { id: 26, group: 'Analgesia & sedation', name: 'Furosemide', unit: 'mg', usualPerKg: [0.5, 1], defaultStockPerMl: 10, frequency: 'q6–12h', note: 'Adult often 20–40 mg; higher if already on loop diuretics.' },

  { id: 27, group: 'Antibiotics & antifungals', name: 'Cefazolin – prophylaxis', unit: 'mg', usualPerKg: [30, 30], cap: 2000, defaultStockPerMl: 100, frequency: 'Within 60 min of incision; redose q4h intra-op & after CPB; then q8h ≤48 h', dosesPerDay: 3, note: '3 g if ≥120 kg.' },
  { id: 28, group: 'Antibiotics & antifungals', name: 'Cefuroxime – prophylaxis', unit: 'mg', usualPerKg: [50, 50], cap: 1500, defaultStockPerMl: 100, frequency: 'Within 60 min of incision; redose q4h intra-op; then q8h ≤48 h', dosesPerDay: 3 },
  { id: 29, group: 'Antibiotics & antifungals', name: 'Vancomycin', unit: 'mg', usualPerKg: [15, 15], cap: 2000, defaultStockPerMl: 50, frequency: 'Prophylaxis: start 60–120 min pre-incision. Treatment: q6h paeds, q8–12h adult, by levels', note: 'Dilute to ≤5 mg/ml; infuse over ≥60 min (red-man).' },
  { id: 30, group: 'Antibiotics & antifungals', name: 'Teicoplanin', unit: 'mg', usualPerKg: [10, 10], defaultStockPerMl: 133, frequency: 'Load q12h × 3 doses, then 6–10 mg/kg q24h', note: '400 mg vial in 3 ml.' },
  { id: 31, group: 'Antibiotics & antifungals', name: 'Linezolid', unit: 'mg', usualPerKg: [10, 10], cap: 600, defaultStockPerMl: 2, frequency: 'q8h <12 yr; 600 mg q12h ≥12 yr', dosesPerDay: 3 },
  { id: 32, group: 'Antibiotics & antifungals', name: 'Piperacillin-tazobactam', unit: 'mg', usualPerKg: [80, 100], cap: 4000, defaultStockPerMl: 200, frequency: 'q6–8h, over 30 min (or extended 4 h)', dosesPerDay: 4, note: 'Dose is the piperacillin part: 4 g pip = 4.5 g vial. Stock = 4.5 g vial in 20 ml.' },
  { id: 33, group: 'Antibiotics & antifungals', name: 'Meropenem – standard', unit: 'mg', usualPerKg: [20, 20], cap: 1000, defaultStockPerMl: 50, frequency: 'q8h', dosesPerDay: 3 },
  { id: 34, group: 'Antibiotics & antifungals', name: 'Meropenem – severe / meningitis', unit: 'mg', usualPerKg: [40, 40], cap: 2000, defaultStockPerMl: 50, frequency: 'q8h (extended infusion option)', dosesPerDay: 3 },
  { id: 35, group: 'Antibiotics & antifungals', name: 'Cefepime', unit: 'mg', usualPerKg: [50, 50], cap: 2000, defaultStockPerMl: 100, frequency: 'q8–12h', dosesPerDay: 3 },
  { id: 36, group: 'Antibiotics & antifungals', name: 'Ceftazidime', unit: 'mg', usualPerKg: [50, 50], cap: 2000, defaultStockPerMl: 100, frequency: 'q8h', dosesPerDay: 3 },
  { id: 37, group: 'Antibiotics & antifungals', name: 'Ceftriaxone', unit: 'mg', usualPerKg: [50, 50], cap: 2000, defaultStockPerMl: 100, frequency: 'q12–24h' },
  { id: 38, group: 'Antibiotics & antifungals', name: 'Amikacin', unit: 'mg', usualPerKg: [15, 15], cap: 1500, defaultStockPerMl: 50, frequency: 'q24h; check levels', dosesPerDay: 1, note: 'Paeds vial 100 mg/2 ml (50 mg/ml); adult 500 mg/2 ml (250 mg/ml).' },
  { id: 39, group: 'Antibiotics & antifungals', name: 'Gentamicin', unit: 'mg', usualPerKg: [5, 7], defaultStockPerMl: 40, frequency: 'q24h; check levels', dosesPerDay: 1, note: 'Neonates: interval by gestational/postnatal age.' },
  { id: 40, group: 'Antibiotics & antifungals', name: 'Metronidazole', unit: 'mg', usualPerKg: [7.5, 7.5], cap: 500, defaultStockPerMl: 5, frequency: 'q8h', dosesPerDay: 3 },
  { id: 41, group: 'Antibiotics & antifungals', name: 'Fluconazole', unit: 'mg', usualPerKg: [6, 12], cap: 800, defaultStockPerMl: 2, frequency: 'q24h (12 mg/kg loading)', dosesPerDay: 1 },
  { id: 42, group: 'Antibiotics & antifungals', name: 'Amphotericin B liposomal', unit: 'mg', usualPerKg: [3, 5], defaultStockPerMl: 4, frequency: 'q24h over 2 h', dosesPerDay: 1, note: '50 mg vial in 12.5 ml.' },
];

export const BOLUS_GROUPS: string[] = Array.from(
  new Set(BOLUS_DRUGS.map((d) => d.group))
);

export const ADULT_STANDARD_DOSES: AdultStandardDose[] = [
  { id: 0, group: 'Antiarrhythmics & rate control', name: 'Adenosine', doseText: '6 mg → 12 mg → 12 mg', volumeDoseQty: 6, unit: 'mg', stockPerMl: 3, schedule: 'Rapid IV push + 20 ml flush; next dose after 1–2 min', note: 'Halve to 3 mg via central line, after heart transplant or with dipyridamole.' },
  { id: 1, group: 'Antiarrhythmics & rate control', name: 'Amiodarone (stable VT / AF)', doseText: '150 mg over 10 min, or 300 mg over 1 h', volumeDoseQty: 300, unit: 'mg', stockPerMl: 50, schedule: 'Then 1 mg/min × 6 h, then 0.5 mg/min × 18 h', note: 'Max ~2.2 g/24 h. Central line preferred.' },
  { id: 2, group: 'Antiarrhythmics & rate control', name: 'Amiodarone (VF / pulseless VT)', doseText: '300 mg, then 150 mg', volumeDoseQty: 300, unit: 'mg', stockPerMl: 50, schedule: 'IV push after 3rd shock; 150 mg after 5th' },
  { id: 3, group: 'Antiarrhythmics & rate control', name: 'Lignocaine (lidocaine)', doseText: '100 mg (1–1.5 mg/kg)', volumeDoseQty: 100, unit: 'mg', stockPerMl: 20, schedule: 'IV over 2 min; repeat 50 mg; then 1–4 mg/min', note: 'Max 3 mg/kg in first hour.' },
  { id: 4, group: 'Antiarrhythmics & rate control', name: 'Metoprolol', doseText: '5 mg', volumeDoseQty: 5, unit: 'mg', stockPerMl: 1, schedule: 'IV over 2 min, q5 min, up to 15 mg', note: 'Avoid in low output state.' },
  { id: 5, group: 'Antiarrhythmics & rate control', name: 'Diltiazem', doseText: '20 mg (0.25 mg/kg)', volumeDoseQty: 20, unit: 'mg', stockPerMl: 5, schedule: 'IV over 2 min; 25 mg after 15 min if needed; then 5–15 mg/hr' },
  { id: 6, group: 'Antiarrhythmics & rate control', name: 'Verapamil', doseText: '5 mg', volumeDoseQty: 5, unit: 'mg', stockPerMl: 2.5, schedule: 'IV over 2 min; repeat 5–10 mg after 15–30 min', note: 'Avoid with β-blockers, poor LV, WPW with AF.' },
  { id: 7, group: 'Antiarrhythmics & rate control', name: 'Digoxin (AF rate control)', doseText: '0.5 mg load', volumeDoseQty: 0.5, unit: 'mg', stockPerMl: 0.25, schedule: 'IV over 10–20 min; then 0.25 mg q6h to total 1 mg', note: 'Reduce in renal impairment; check K⁺; avoid in WPW.' },
  { id: 8, group: 'Antiarrhythmics & rate control', name: 'Magnesium sulphate', doseText: '2 g', volumeDoseQty: 2000, unit: 'mg', stockPerMl: 500, schedule: 'IV over 10–15 min (push in torsades arrest)', note: '4 ml of 50%, diluted.' },
  { id: 9, group: 'Antiarrhythmics & rate control', name: 'Atropine', doseText: '1 mg', volumeDoseQty: 1, unit: 'mg', stockPerMl: 0.6, schedule: 'IV q3–5 min, max 3 mg' },

  { id: 10, group: 'Resuscitation', name: 'Adrenaline (cardiac arrest)', doseText: '1 mg', volumeDoseQty: 1, unit: 'mg', stockPerMl: 0.1, schedule: 'IV q3–5 min', note: '10 ml of 1:10,000. After cardiac surgery, follow CALS: smaller doses/early resternotomy.' },
  { id: 11, group: 'Resuscitation', name: 'Phenylephrine bolus', doseText: '50–100 mcg', volumeDoseQty: 100, unit: 'mcg', stockPerMl: 100, schedule: 'IV q2–5 min PRN', note: 'Stock 10 mg in 100 ml.' },
  { id: 12, group: 'Resuscitation', name: 'Calcium chloride 10%', doseText: '1 g', volumeDoseQty: 1000, unit: 'mg', stockPerMl: 100, schedule: 'Slow IV, central line preferred' },
  { id: 13, group: 'Resuscitation', name: 'Calcium gluconate 10%', doseText: '1–2 g', volumeDoseQty: 1000, unit: 'mg', stockPerMl: 100, schedule: 'IV over 5–10 min' },
  { id: 14, group: 'Resuscitation', name: 'Sodium bicarbonate 8.4%', doseText: '50 mEq', volumeDoseQty: 50, unit: 'mEq', stockPerMl: 1, schedule: 'Slow IV; guided by ABG' },
  { id: 15, group: 'Resuscitation', name: 'Dextrose 50%', doseText: '25 g', volumeDoseQty: 25, unit: 'g', stockPerMl: 0.5, schedule: 'IV for hypoglycaemia' },
  { id: 16, group: 'Resuscitation', name: 'Insulin + dextrose (hyperkalaemia)', doseText: '10 U regular insulin + 25 g dextrose', schedule: 'IV over 15–30 min; monitor glucose hourly' },

  { id: 17, group: 'CPB, anticoagulation & haemostasis', name: 'Protamine', doseText: '1 mg per 100 U heparin', unit: 'mg', stockPerMl: 10, schedule: 'Slow IV, ≤5 mg/min (max 50 mg per 10 min)', note: 'Test dose; watch for pulmonary hypertension and hypotension.' },
  { id: 18, group: 'CPB, anticoagulation & haemostasis', name: 'Tranexamic acid', doseText: '1 g', volumeDoseQty: 1000, unit: 'mg', stockPerMl: 100, schedule: 'IV over 10 min', note: 'Cardiac protocols are often weight-based; see bolus section.' },
  { id: 19, group: 'CPB, anticoagulation & haemostasis', name: 'Vitamin K (phytonadione)', doseText: '10 mg', volumeDoseQty: 10, unit: 'mg', stockPerMl: 10, schedule: 'Slow IV over 20–30 min' },
  { id: 20, group: 'CPB, anticoagulation & haemostasis', name: 'Heparin (DVT prophylaxis)', doseText: '5000 U', volumeDoseQty: 5000, unit: 'U', stockPerMl: 5000, schedule: 'SC q8–12h' },
  { id: 21, group: 'CPB, anticoagulation & haemostasis', name: 'Enoxaparin (prophylaxis)', doseText: '40 mg', volumeDoseQty: 40, unit: 'mg', stockPerMl: 100, schedule: 'SC q24h', note: 'Treatment 1 mg/kg q12h. Reduce if CrCl <30.' },

  { id: 22, group: 'Analgesia, sedation & supportive', name: 'Paracetamol IV', doseText: '1 g', volumeDoseQty: 1000, unit: 'mg', stockPerMl: 10, schedule: 'Over 15 min, q6h (max 4 g/day)', note: '15 mg/kg if <50 kg.' },
  { id: 23, group: 'Analgesia, sedation & supportive', name: 'Morphine', doseText: '2–4 mg', volumeDoseQty: 2, unit: 'mg', stockPerMl: 10, schedule: 'Slow IV q2–4h PRN', note: 'Dilute 10 mg ampoule to 10 ml.' },
  { id: 24, group: 'Analgesia, sedation & supportive', name: 'Fentanyl', doseText: '25–50 mcg', volumeDoseQty: 50, unit: 'mcg', stockPerMl: 50, schedule: 'Slow IV PRN' },
  { id: 25, group: 'Analgesia, sedation & supportive', name: 'Tramadol', doseText: '50–100 mg', volumeDoseQty: 100, unit: 'mg', stockPerMl: 50, schedule: 'Slow IV q6–8h (max 400 mg/day)' },
  { id: 26, group: 'Analgesia, sedation & supportive', name: 'Midazolam', doseText: '1–2 mg', volumeDoseQty: 1, unit: 'mg', stockPerMl: 1, schedule: 'Slow IV PRN' },
  { id: 27, group: 'Analgesia, sedation & supportive', name: 'Ondansetron', doseText: '4 mg', volumeDoseQty: 4, unit: 'mg', stockPerMl: 2, schedule: 'IV q8h', note: 'Prolongs QT.' },
  { id: 28, group: 'Analgesia, sedation & supportive', name: 'Metoclopramide', doseText: '10 mg', volumeDoseQty: 10, unit: 'mg', stockPerMl: 5, schedule: 'IV q8h' },
  { id: 29, group: 'Analgesia, sedation & supportive', name: 'Pantoprazole', doseText: '40 mg', volumeDoseQty: 40, unit: 'mg', stockPerMl: 4, schedule: 'IV q24h (q12h for GI bleed)', note: '40 mg vial in 10 ml.' },
  { id: 30, group: 'Analgesia, sedation & supportive', name: 'Furosemide', doseText: '20–40 mg', volumeDoseQty: 40, unit: 'mg', stockPerMl: 10, schedule: 'IV q6–12h; titrate to response' },
  { id: 31, group: 'Analgesia, sedation & supportive', name: 'Hydrocortisone', doseText: '50 mg', volumeDoseQty: 50, unit: 'mg', stockPerMl: 50, schedule: 'IV q6h (refractory vasoplegia / adrenal insufficiency)' },

  { id: 32, group: 'Antibiotics', name: 'Cefazolin – prophylaxis', doseText: '2 g (3 g if ≥120 kg)', volumeDoseQty: 2000, unit: 'mg', stockPerMl: 100, schedule: 'Within 60 min of incision; redose q4h & after CPB; then 2 g q8h ≤48 h' },
  { id: 33, group: 'Antibiotics', name: 'Cefuroxime – prophylaxis', doseText: '1.5 g', volumeDoseQty: 1500, unit: 'mg', stockPerMl: 100, schedule: 'Within 60 min of incision; redose q4h; then 750 mg–1.5 g q8h ≤48 h' },
  { id: 34, group: 'Antibiotics', name: 'Vancomycin', doseText: '1 g (15–20 mg/kg)', volumeDoseQty: 1000, unit: 'mg', stockPerMl: 50, schedule: 'q12h; prophylaxis started 60–120 min pre-incision', note: 'Dose by weight and trough/AUC; load 20–25 mg/kg in sepsis. Infuse ≥60 min per g.' },
  { id: 35, group: 'Antibiotics', name: 'Teicoplanin', doseText: '400 mg (6 mg/kg)', volumeDoseQty: 400, unit: 'mg', stockPerMl: 133, schedule: 'q12h × 3 doses, then q24h', note: 'Severe infection: 12 mg/kg.' },
  { id: 36, group: 'Antibiotics', name: 'Linezolid', doseText: '600 mg', volumeDoseQty: 600, unit: 'mg', stockPerMl: 2, schedule: 'IV over 30–120 min, q12h', note: 'Thrombocytopenia beyond 2 weeks; serotonin syndrome risk.' },
  { id: 37, group: 'Antibiotics', name: 'Piperacillin-tazobactam', doseText: '4.5 g', volumeDoseQty: 4500, unit: 'mg', stockPerMl: 225, schedule: 'q6h (q8h for milder infection); extended 4 h infusion option', note: 'Stock = 4.5 g vial in 20 ml. Reduce if CrCl <40.' },
  { id: 38, group: 'Antibiotics', name: 'Cefoperazone-sulbactam (1:1)', doseText: '2 g', volumeDoseQty: 2000, unit: 'mg', stockPerMl: 100, schedule: 'q12h; up to 4 g q12h', note: 'Max sulbactam 4 g/day. Watch INR.' },
  { id: 39, group: 'Antibiotics', name: 'Meropenem', doseText: '1 g (2 g for severe / CNS)', volumeDoseQty: 1000, unit: 'mg', stockPerMl: 50, schedule: 'q8h; extended 3 h infusion option', note: 'Reduce if CrCl <50.' },
  { id: 40, group: 'Antibiotics', name: 'Imipenem-cilastatin', doseText: '500 mg', volumeDoseQty: 500, unit: 'mg', stockPerMl: 5, schedule: 'q6h over 30–60 min', note: 'Seizure risk; reduce in renal impairment.' },
  { id: 41, group: 'Antibiotics', name: 'Cefepime', doseText: '2 g', volumeDoseQty: 2000, unit: 'mg', stockPerMl: 100, schedule: 'q8h (q12h for milder infection)', note: 'Neurotoxicity in renal impairment.' },
  { id: 42, group: 'Antibiotics', name: 'Ceftazidime', doseText: '2 g', volumeDoseQty: 2000, unit: 'mg', stockPerMl: 100, schedule: 'q8h' },
  { id: 43, group: 'Antibiotics', name: 'Ceftriaxone', doseText: '1–2 g', volumeDoseQty: 2000, unit: 'mg', stockPerMl: 100, schedule: 'q24h (2 g q12h for CNS / endocarditis)' },
  { id: 44, group: 'Antibiotics', name: 'Amikacin', doseText: '15 mg/kg (≈1 g)', volumeDoseQty: 1000, unit: 'mg', stockPerMl: 250, schedule: 'q24h', note: 'Weight-based; adjust by levels and CrCl.' },
  { id: 45, group: 'Antibiotics', name: 'Gentamicin', doseText: '5–7 mg/kg (synergy: 1 mg/kg q8h)', schedule: 'q24h; endocarditis synergy q8h', note: 'Weight-based; adjust by levels.' },
  { id: 46, group: 'Antibiotics', name: 'Colistin (CMS)', doseText: '9 MIU load, then 4.5 MIU', schedule: 'Load once, then q12h (start 12–24 h after load)', note: 'Normal renal function; reduce by CrCl. Nephro- and neurotoxic.' },
  { id: 47, group: 'Antibiotics', name: 'Metronidazole', doseText: '500 mg', volumeDoseQty: 500, unit: 'mg', stockPerMl: 5, schedule: 'IV q8h' },
  { id: 48, group: 'Antibiotics', name: 'Clindamycin', doseText: '600 mg', volumeDoseQty: 600, unit: 'mg', stockPerMl: 150, schedule: 'IV q8h, diluted, over ≥20 min' },
  { id: 49, group: 'Antibiotics', name: 'Levofloxacin', doseText: '750 mg', volumeDoseQty: 750, unit: 'mg', stockPerMl: 5, schedule: 'IV q24h over 90 min', note: 'QT prolongation.' },
  { id: 50, group: 'Antibiotics', name: 'Ciprofloxacin', doseText: '400 mg', volumeDoseQty: 400, unit: 'mg', stockPerMl: 2, schedule: 'IV q8–12h over 60 min' },
  { id: 51, group: 'Antibiotics', name: 'Tigecycline', doseText: '100 mg load, then 50 mg', schedule: 'q12h' },

  { id: 52, group: 'Antifungals', name: 'Fluconazole', doseText: '800 mg load, then 400 mg', volumeDoseQty: 800, unit: 'mg', stockPerMl: 2, schedule: 'q24h', note: 'Reduce maintenance if CrCl <50.' },
  { id: 53, group: 'Antifungals', name: 'Caspofungin', doseText: '70 mg load, then 50 mg', schedule: 'q24h over 1 h', note: '35 mg maintenance in moderate hepatic impairment.' },
  { id: 54, group: 'Antifungals', name: 'Voriconazole', doseText: '6 mg/kg q12h × 2, then 4 mg/kg', schedule: 'q12h', note: 'Weight-based; check levels; avoid IV if CrCl <50.' },
  { id: 55, group: 'Antifungals', name: 'Amphotericin B liposomal', doseText: '3–5 mg/kg', schedule: 'q24h over 2 h', note: 'Weight-based; see bolus section.' },
];

export const ADULT_DOSE_GROUPS: string[] = Array.from(
  new Set(ADULT_STANDARD_DOSES.map((d) => d.group))
);

export function parseDoseUnit(du: DoseUnit): { amountUnit: AmountUnit; perKg: boolean; timeUnit: 'min' | 'hr' } {
  const parts = du.split('/');
  const perKg = parts[1] === 'kg';
  return {
    amountUnit: parts[0] as AmountUnit,
    perKg,
    timeUnit: (perKg ? parts[2] : parts[1]) as 'min' | 'hr',
  };
}

export function needsWeight(du: DoseUnit): boolean {
  return parseDoseUnit(du).perKg;
}

export function toBasePerMin(value: number, du: DoseUnit, weightKg: number): number {
  const u = parseDoseUnit(du);
  return (value * AMOUNT_FACTORS[u.amountUnit] * (u.perKg ? weightKg : 1)) / (u.timeUnit === 'hr' ? 60 : 1);
}

export function fromBasePerMin(basePerMin: number, du: DoseUnit, weightKg: number): number {
  const u = parseDoseUnit(du);
  return (basePerMin * (u.timeUnit === 'hr' ? 60 : 1)) / (u.perKg ? weightKg : 1) / AMOUNT_FACTORS[u.amountUnit];
}

export function calcConcentrationBasePerMl(amount: number, amountUnit: AmountUnit, volumeMl: number): number {
  if (!(amount > 0) || !(volumeMl > 0)) return NaN;
  return (amount * AMOUNT_FACTORS[amountUnit]) / volumeMl;
}

export function formatDose(x: number): string {
  if (!Number.isFinite(x)) return '—';
  const a = Math.abs(x);
  const s =
    a >= 100
      ? x.toFixed(0)
      : a >= 10
        ? x.toFixed(1)
        : a >= 1
          ? x.toFixed(2)
          : a >= 0.1
            ? x.toFixed(3)
            : x.toPrecision(2);
  return String(parseFloat(s));
}

export function formatRate(x: number): string {
  if (!Number.isFinite(x)) return '—';
  return String(parseFloat(x >= 10 ? x.toFixed(1) : x.toFixed(2)));
}

export function sigDigits(x: number, n: number): number {
  return x ? parseFloat(x.toPrecision(n)) : 0;
}

export function getRangeInUnit(
  drug: InfusionDrug,
  doseUnit: DoseUnit,
  weightKg: number
): { lo: number; hi: number; max: number | null } | null {
  if (!drug.usualRange) return null;
  const mix = needsWeight(drug.defaultDoseUnit) !== needsWeight(doseUnit);
  if (mix && !(weightKg > 0)) return null;
  const w = weightKg > 0 ? weightKg : 1;
  const convert = (val: number) => fromBasePerMin(toBasePerMin(val, drug.defaultDoseUnit, w), doseUnit, w);
  return {
    lo: convert(drug.usualRange[0]),
    hi: convert(drug.usualRange[1]),
    max: drug.maxDose != null ? convert(drug.maxDose) : null,
  };
}

export function getDoseStatus(
  value: number,
  drug: InfusionDrug,
  doseUnit: DoseUnit,
  weightKg: number
): DoseStatus | null {
  const range = getRangeInUnit(drug, doseUnit, weightKg);
  if (!range || !Number.isFinite(value) || value <= 0) return null;
  const eps = 1e-9;
  if (range.max != null && value > range.max * (1 + eps)) {
    return { code: 'hi', label: 'Above usual maximum' };
  }
  if (value > range.hi * (1 + eps)) {
    return { code: 'hiu', label: 'Above usual range' };
  }
  if (value < range.lo * (1 - eps)) {
    return { code: 'lo', label: 'Below usual range' };
  }
  return { code: 'ok', label: 'Within usual range' };
}

export function defaultBuilderTarget(drug: InfusionDrug, doseUnit: DoseUnit, weightKg: number): string {
  const range = getRangeInUnit(drug, doseUnit, weightKg);
  if (!range) return '';
  const t = range.hi / 3;
  const ladder = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500];
  let best = ladder[0];
  for (const step of ladder) {
    if (step <= t) best = step;
  }
  return String(best);
}

export function generateTitrationSteps(
  drug: InfusionDrug,
  doseUnit: DoseUnit,
  concBasePerMl: number,
  weightKg: number
): Array<{ dose: number; rateMlHr: number; status: DoseStatus | null }> {
  const range = getRangeInUnit(drug, doseUnit, weightKg);
  const weightOk = !needsWeight(doseUnit) || weightKg > 0;
  if (!range || !(concBasePerMl > 0) || !weightOk) return [];
  const top = range.max != null ? Math.max(range.max, range.hi) : range.hi;
  const rawSteps: number[] = [];
  for (let k = 0; k < 8; k++) {
    rawSteps.push(sigDigits(range.lo + ((top - range.lo) * k) / 7, 2));
  }
  const uniqueSteps = Array.from(new Set(rawSteps));
  return uniqueSteps.map((dose) => ({
    dose,
    rateMlHr: (toBasePerMin(dose, doseUnit, weightKg) * 60) / concBasePerMl,
    status: getDoseStatus(dose, drug, doseUnit, weightKg),
  }));
}

export function calcSyringeBuilderAmount(
  targetDoseAt1MlHr: number,
  doseUnit: DoseUnit,
  amountUnit: AmountUnit,
  volumeMl: number,
  weightKg: number
): number {
  const weightOk = !needsWeight(doseUnit) || weightKg > 0;
  if (!(targetDoseAt1MlHr > 0) || !(volumeMl > 0) || !weightOk) return NaN;
  return (toBasePerMin(targetDoseAt1MlHr, doseUnit, weightKg) * 60 * volumeMl) / AMOUNT_FACTORS[amountUnit];
}

export function getBolusCap(drug: BolusDrug, weightKg: number): number | null {
  if (drug.cap == null) return null;
  if (Array.isArray(drug.cap)) {
    return weightKg >= 40 ? drug.cap[1] : drug.cap[0];
  }
  return drug.cap;
}

export function calcBolusDose(
  drug: BolusDrug,
  dosePerKg: number,
  weightKg: number
): { raw: number; finalDose: number; capped: boolean; cap: number | null } {
  const raw = dosePerKg * weightKg;
  const cap = getBolusCap(drug, weightKg);
  const capped = cap != null && raw > cap;
  return {
    raw,
    finalDose: capped ? cap : raw,
    capped,
    cap,
  };
}
