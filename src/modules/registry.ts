export type ToolModuleId = 'zscore' | 'icu-drugs';
export type AppViewId = 'home' | ToolModuleId | 'about';

export interface CtvsToolModule {
  id: ToolModuleId;
  title: string;
  shortLabel: string;
  category: string;
  summary: string;
  highlights: string[];
  icon: 'heart-pulse' | 'syringe';
}

/**
 * Central CTVS Companion tool registry.
 * Future clinical tools (e.g., CPB Flow & Prime, Valve Area / PPM, Ventilator Settings)
 * can be registered here and plugged into the Home Hub and navigation shell without
 * re-architecting the application.
 */
export const CTVS_MODULES: CtvsToolModule[] = [
  {
    id: 'zscore',
    title: 'Cardiac Z-Scores',
    shortLabel: 'Z-Scores',
    category: 'Echocardiography',
    summary:
      'BSA-indexed z-scores for ten cardiac structures from the Daubeney (Wessex) log-normal equations (Cardiol Young 1999).',
    highlights: [
      'Expected diameters (z = −3 to +3) across valves, PA trunk & branches, aortic root, SoV & STJ',
      'Observed measurement → exact z-score & percentile with interactive nomogram curve',
      'Automatic flag when BSA falls outside the 0.1–2.0 m² reference cohort',
    ],
    icon: 'heart-pulse',
  },
  {
    id: 'icu-drugs',
    title: 'ICU Drug Calculator',
    shortLabel: 'ICU Drugs',
    category: 'Cardiac ICU Dosing',
    summary:
      'Bidirectional infusion rates, active pump readback with total fluids, weight-based boluses with automatic caps, and adult regimens.',
    highlights: [
      '36 cardiac ICU infusions with editable syringes, titration tables & weight-based syringe builder',
      'Running infusions board reading back each dose plus hourly and 24-hour fluid load',
      '43 weight-based boluses with auto-caps & 55 searchable fixed adult standard doses',
    ],
    icon: 'syringe',
  },
];
