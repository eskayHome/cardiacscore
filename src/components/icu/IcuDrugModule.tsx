import React, { useState } from 'react';
import { BookOpen, Droplets, Scale, Sliders, Syringe } from 'lucide-react';
import { RunningInfusionItem } from '../../data/icuDrugs';
import { usePatient } from '../../context/PatientContext';
import { AdultDosesTab } from './AdultDosesTab';
import { BolusDosesTab } from './BolusDosesTab';
import { InfusionCalculatorTab, LoadedPumpSeed } from './InfusionCalculatorTab';
import { RunningInfusionsTab } from './RunningInfusionsTab';

export type IcuSubTab = 'infusions' | 'running' | 'bolus' | 'adult';

const WEIGHT_PRESETS = [
  { label: 'Neonate', weight: 3.5, height: 50 },
  { label: 'Toddler', weight: 12.5, height: 88 },
  { label: 'Child', weight: 26, height: 128 },
  { label: 'Adult', weight: 70, height: 170 },
];

interface IcuDrugModuleProps {
  initialTab?: IcuSubTab;
  isMobileLayout: boolean;
}

export const IcuDrugModule: React.FC<IcuDrugModuleProps> = ({
  initialTab = 'infusions',
  isMobileLayout,
}) => {
  const { weight, setWeight, applyPreset, runningInfusions } = usePatient();
  const [activeTab, setActiveTab] = useState<IcuSubTab>(initialTab);
  const [loadedSeed, setLoadedSeed] = useState<LoadedPumpSeed | null>(null);

  const handleLoadRunningIntoCalculator = (item: RunningInfusionItem) => {
    setLoadedSeed({
      token: Date.now(),
      drugId: item.drugId,
      amount: item.amount,
      amountUnit: item.amountUnit,
      volumeMl: item.volumeMl,
      doseUnit: item.doseUnit,
      rateMlHr: item.rateMlHr,
    });
    setActiveTab('infusions');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-5">
      {/* Header & Synced Patient Weight Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#1A5C6B]">
            Cardiac ICU Formulary · Editable Syringes &amp; Auto-Caps
          </div>
          <h1
            className={`font-extrabold tracking-tight text-[#132028] mt-1 ${
              isMobileLayout ? 'text-[22px] leading-tight' : 'text-[28px] sm:text-[32px] leading-tight'
            }`}
          >
            ICU <span className="text-[#1A5C6B]">Drug Calculator</span>
          </h1>
          <p className="text-[13.5px] sm:text-[14px] text-[#485B66] max-w-[68ch] mt-1 leading-relaxed">
            Bidirectional infusion rates, running pump readback with total fluid load, weight-based boluses, and fixed adult standard doses.
          </p>
        </div>

        {/* Synced Patient Weight Card */}
        <div className="bg-white border border-[#C6D8DC] rounded-xl px-3.5 py-3 flex flex-col gap-2 shrink-0 md:min-w-[290px]">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="icu-shared-weight"
              className="text-xs font-semibold text-[#354752] flex items-center gap-1.5 whitespace-nowrap"
            >
              <Scale className="w-3.5 h-3.5 text-[#1A5C6B]" aria-hidden="true" />
              <span>Patient weight</span>
            </label>
            <span className="text-[11px] text-[#5A6E78]">Synced with Z-Scores</span>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="icu-shared-weight"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="0"
              className="w-28 min-h-[44px] px-2.5 py-1 font-mono text-2xl font-extrabold text-[#132028] bg-[#F8FAFB] border border-[#CBD8DC] rounded-lg focus:outline-none focus:border-[#1A5C6B] focus:bg-white tabular-nums"
            />
            <span className="font-mono text-sm font-bold text-[#1A5C6B]">kg</span>

            <div className="flex flex-wrap gap-1 ml-auto">
              {WEIGHT_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset.weight, preset.height)}
                  className={`px-2 py-1.5 min-h-[34px] text-[11px] font-semibold rounded-md border transition-colors cursor-pointer tabular-nums ${
                    parseFloat(weight) === preset.weight
                      ? 'bg-[#1A5C6B] text-white border-[#1A5C6B]'
                      : 'bg-[#F4F8F9] text-[#354752] border-[#DCE6E8] hover:border-[#1A5C6B]'
                  }`}
                >
                  {preset.weight}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4 Sub-Tab Segmented Switcher */}
      <div
        role="tablist"
        aria-label="ICU drug calculator sections"
        className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-[#E8EFF0] rounded-xl no-print"
      >
        {(
          [
            { id: 'infusions', label: 'Infusions', icon: <Sliders className="w-4 h-4" /> },
            {
              id: 'running',
              label:
                runningInfusions.length > 0 ? `Running (${runningInfusions.length})` : 'Running',
              icon: <Droplets className="w-4 h-4" />,
            },
            { id: 'bolus', label: 'Boluses', icon: <Syringe className="w-4 h-4" /> },
            { id: 'adult', label: 'Adult Doses', icon: <BookOpen className="w-4 h-4" /> },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-white text-[#132028] shadow-xs'
                  : 'text-[#485B66] hover:text-[#132028]'
              }`}
            >
              <span className={active ? 'text-[#1A5C6B]' : 'text-[#5A6E78]'}>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active ICU Sub-View */}
      {activeTab === 'infusions' && (
        <InfusionCalculatorTab
          loadedSeed={loadedSeed}
          onJumpToRunning={() => {
            setActiveTab('running');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {activeTab === 'running' && (
        <RunningInfusionsTab
          onLoadIntoCalculator={handleLoadRunningIntoCalculator}
          onGoToInfusions={() => setActiveTab('infusions')}
        />
      )}

      {activeTab === 'bolus' && <BolusDosesTab />}

      {activeTab === 'adult' && <AdultDosesTab />}
    </div>
  );
};
