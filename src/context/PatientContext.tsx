import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { calcDuBoisBSA } from '../data/daubeney';
import { RunningInfusionItem } from '../data/icuDrugs';

const STORAGE_KEY = 'ctvsCompanionStateV1';
const LEGACY_INF_KEY = 'ctvsInf1';

interface PersistedState {
  weight?: string;
  height?: string;
  runningInfusions?: RunningInfusionItem[];
}

export interface PatientContextValue {
  weight: string;
  height: string;
  useManualBsa: boolean;
  manualBsa: string;
  weightKg: number;
  bsa: number;
  setWeight: (value: string) => void;
  setHeight: (value: string) => void;
  setManualBsa: (value: string) => void;
  toggleManualBsa: (checked: boolean) => void;
  applyPreset: (weightKg: number, heightCm?: number) => void;
  runningInfusions: RunningInfusionItem[];
  addRunningInfusion: (item: Omit<RunningInfusionItem, 'uid'>) => void;
  updateRunningRate: (uid: string, rateMlHr: string) => void;
  removeRunningInfusion: (uid: string) => void;
  clearRunningInfusions: () => void;
  totalRunningRateMlHr: number;
}

const PatientContext = createContext<PatientContextValue | null>(null);

function loadInitialState(): {
  weight: string;
  height: string;
  runningInfusions: RunningInfusionItem[];
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: PersistedState = JSON.parse(raw);
      return {
        weight: typeof parsed.weight === 'string' ? parsed.weight : '12.5',
        height: typeof parsed.height === 'string' ? parsed.height : '88',
        runningInfusions: Array.isArray(parsed.runningInfusions) ? parsed.runningInfusions : [],
      };
    }
    const legacy = localStorage.getItem(LEGACY_INF_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy);
      const w = Number(parsed?.w);
      return {
        weight: w > 0 ? String(w) : '12.5',
        height: '88',
        runningInfusions: [],
      };
    }
  } catch {
    // Ignore storage read errors in restricted environments
  }
  return {
    weight: '12.5',
    height: '88',
    runningInfusions: [],
  };
}

export const PatientProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadInitialState(), []);

  const [weight, setWeight] = useState<string>(initial.weight);
  const [height, setHeight] = useState<string>(initial.height);
  const [useManualBsa, setUseManualBsa] = useState<boolean>(false);
  const [manualBsa, setManualBsa] = useState<string>('');
  const [runningInfusions, setRunningInfusions] = useState<RunningInfusionItem[]>(
    initial.runningInfusions
  );

  // Persist weight, height, and running infusions locally on-device (zero patient identifiers)
  useEffect(() => {
    try {
      const payload: PersistedState = {
        weight,
        height,
        runningInfusions,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota/privacy mode errors
    }
  }, [weight, height, runningInfusions]);

  const weightKg = useMemo(() => {
    const parsed = parseFloat(weight);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [weight]);

  const bsa = useMemo(() => {
    if (useManualBsa) {
      const parsed = parseFloat(manualBsa);
      return parsed > 0 ? parsed : NaN;
    }
    return calcDuBoisBSA(parseFloat(weight), parseFloat(height));
  }, [useManualBsa, manualBsa, weight, height]);

  const toggleManualBsa = (checked: boolean) => {
    setUseManualBsa(checked);
    if (checked && !manualBsa) {
      const currentDuBois = calcDuBoisBSA(parseFloat(weight), parseFloat(height));
      if (currentDuBois > 0) {
        setManualBsa(currentDuBois.toFixed(2));
      }
    }
  };

  const applyPreset = (presetWeightKg: number, presetHeightCm?: number) => {
    setUseManualBsa(false);
    setWeight(String(presetWeightKg));
    if (typeof presetHeightCm === 'number') {
      setHeight(String(presetHeightCm));
    }
  };

  const addRunningInfusion = (item: Omit<RunningInfusionItem, 'uid'>) => {
    const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setRunningInfusions((prev) => [...prev, { ...item, uid }]);
  };

  const updateRunningRate = (uid: string, rateMlHr: string) => {
    setRunningInfusions((prev) =>
      prev.map((entry) => (entry.uid === uid ? { ...entry, rateMlHr } : entry))
    );
  };

  const removeRunningInfusion = (uid: string) => {
    setRunningInfusions((prev) => prev.filter((entry) => entry.uid !== uid));
  };

  const clearRunningInfusions = () => {
    setRunningInfusions([]);
  };

  const totalRunningRateMlHr = useMemo(
    () =>
      runningInfusions.reduce((sum, item) => {
        const rate = parseFloat(item.rateMlHr);
        return sum + (Number.isFinite(rate) && rate > 0 ? rate : 0);
      }, 0),
    [runningInfusions]
  );

  const value: PatientContextValue = {
    weight,
    height,
    useManualBsa,
    manualBsa,
    weightKg,
    bsa,
    setWeight,
    setHeight,
    setManualBsa,
    toggleManualBsa,
    applyPreset,
    runningInfusions,
    addRunningInfusion,
    updateRunningRate,
    removeRunningInfusion,
    clearRunningInfusions,
    totalRunningRateMlHr,
  };

  return <PatientContext.Provider value={value}>{children}</PatientContext.Provider>;
};

export function usePatient(): PatientContextValue {
  const ctx = useContext(PatientContext);
  if (!ctx) {
    throw new Error('usePatient must be used within a PatientProvider');
  }
  return ctx;
}
