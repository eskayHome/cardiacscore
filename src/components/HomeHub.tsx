import React from 'react';
import {
  ArrowRight,
  HeartPulse,
  Info,
  Scale,
  ShieldCheck,
  Syringe,
} from 'lucide-react';
import { CTVS_MODULES, ToolModuleId } from '../modules/registry';
import { usePatient } from '../context/PatientContext';
import { formatRate } from '../data/icuDrugs';
import { IcuSubTab } from './icu/IcuDrugModule';

const HUB_PRESETS = [
  { label: 'Neonate', weight: 3.5, height: 50 },
  { label: 'Toddler', weight: 12.5, height: 88 },
  { label: 'Child', weight: 26, height: 128 },
  { label: 'Adult', weight: 70, height: 170 },
];

interface HomeHubProps {
  onOpenModule: (moduleId: ToolModuleId, icuTab?: IcuSubTab) => void;
  onOpenAbout: () => void;
  isMobileLayout: boolean;
}

export const HomeHub: React.FC<HomeHubProps> = ({
  onOpenModule,
  onOpenAbout,
  isMobileLayout,
}) => {
  const {
    weight,
    height,
    setWeight,
    setHeight,
    bsa,
    applyPreset,
    runningInfusions,
    totalRunningRateMlHr,
  } = usePatient();

  const bsaOutOfRef = bsa > 0 && (bsa < 0.1 || bsa > 2.0);

  return (
    <div className="space-y-6">
      {/* Compact Clinical Hero */}
      <div>
        <div className="text-xs font-semibold text-[#1A5C6B]">
          Bedside Reference · Cardiothoracic &amp; Vascular Surgery
        </div>
        <h1
          className={`font-extrabold tracking-tight text-[#132028] mt-1 ${
            isMobileLayout ? 'text-[24px] leading-tight' : 'text-[30px] sm:text-[34px] leading-tight'
          }`}
        >
          CTVS <span className="text-[#1A5C6B]">Companion</span>
        </h1>
        <p className="text-[14px] sm:text-[15px] text-[#485B66] max-w-[68ch] mt-1.5 leading-relaxed">
          Cardiac z-scores and ICU drug dosing in one place. Every calculation runs locally on this device, with no internet connection or patient identifiers required.
        </p>
      </div>

      {/* Synced Active Patient Strip */}
      <section
        aria-label="Active patient parameters"
        className="bg-white border border-[#C6D8DC] rounded-xl p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[#E8EFF0]">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#1A5C6B]" aria-hidden="true" />
            <h2 className="text-sm font-bold text-[#132028]">Active Patient Parameters</h2>
          </div>
          <span className="text-xs text-[#5A6E78]">
            Weight &amp; height stay synced across Cardiac Z-Scores and ICU Drug Calculator
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.1fr)] gap-3.5 items-end">
          <div>
            <label htmlFor="hub-weight" className="block text-xs font-semibold text-[#354752] mb-1">
              Weight (kg)
            </label>
            <input
              id="hub-weight"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 font-mono text-lg font-bold text-[#132028] bg-[#F8FAFB] border border-[#CBD8DC] rounded-lg focus:outline-none focus:border-[#1A5C6B] focus:bg-white tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="hub-height" className="block text-xs font-semibold text-[#354752] mb-1">
              Height (cm)
            </label>
            <input
              id="hub-height"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 font-mono text-lg font-bold text-[#132028] bg-[#F8FAFB] border border-[#CBD8DC] rounded-lg focus:outline-none focus:border-[#1A5C6B] focus:bg-white tabular-nums"
            />
          </div>

          <div className="rounded-lg bg-[#EDF5F6] border border-[#C6DCE0] px-3.5 py-2.5 flex items-center justify-between gap-2 min-h-[44px]">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#485B66]">
                Du Bois BSA
              </div>
              <div className="font-mono text-xl font-extrabold text-[#164C59] tabular-nums">
                {bsa > 0 ? `${bsa.toFixed(2)} m²` : '—'}
              </div>
            </div>
            {bsaOutOfRef && (
              <span className="text-[11px] font-semibold text-[#92400E] text-right">
                Outside 0.1–2.0 m² cohort
              </span>
            )}
          </div>
        </div>

        <div className="mt-3.5 pt-3 border-t border-[#EEF3F4] flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#5A6E78] mr-1">Quick presets:</span>
          {HUB_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyPreset(p.weight, p.height)}
              className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                parseFloat(weight) === p.weight && parseFloat(height) === p.height
                  ? 'bg-[#1A5C6B] text-white border-[#1A5C6B]'
                  : 'bg-[#F8FAFB] text-[#354752] border-[#D5E0E2] hover:border-[#1A5C6B]'
              }`}
            >
              {p.label} · {p.weight} kg / {p.height} cm
            </button>
          ))}
        </div>
      </section>

      {/* Modular Clinical Tools Grid */}
      <section aria-label="Clinical modules" className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {CTVS_MODULES.map((mod) => {
          const isZScore = mod.id === 'zscore';
          return (
            <article
              key={mod.id}
              className="bg-white border border-[#D5E0E2] hover:border-[#1A5C6B] rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors"
            >
              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#EDF5F6] border border-[#C6DCE0] text-[#1A5C6B] flex items-center justify-center shrink-0">
                      {mod.icon === 'heart-pulse' ? (
                        <HeartPulse className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <Syringe className="w-5 h-5" aria-hidden="true" />
                      )}
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#1A5C6B]">
                        {mod.category}
                      </div>
                      <h2 className="text-lg font-extrabold tracking-tight text-[#132028]">
                        {mod.title}
                      </h2>
                    </div>
                  </div>

                  {/* Live Patient-Synced Context Readout */}
                  <div className="text-right font-mono text-xs tabular-nums">
                    {isZScore ? (
                      <span className="font-semibold text-[#164C59]">
                        {bsa > 0 ? `BSA ${bsa.toFixed(2)} m²` : 'Enter size'}
                      </span>
                    ) : runningInfusions.length > 0 ? (
                      <span className="font-semibold text-[#164C59]">
                        {runningInfusions.length} running · {formatRate(totalRunningRateMlHr)} ml/hr
                      </span>
                    ) : (
                      <span className="text-[#5A6E78]">36 inf · 43 bolus · 55 adult</span>
                    )}
                  </div>
                </div>

                <p className="text-[13.5px] text-[#485B66] leading-relaxed">{mod.summary}</p>

                <ul className="space-y-1.5 text-xs sm:text-[13px] text-[#354752]">
                  {mod.highlights.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full bg-[#1A5C6B] mt-1.5 shrink-0"
                      />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-[#EEF3F4] space-y-2.5">
                <button
                  type="button"
                  onClick={() => onOpenModule(mod.id)}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#1A5C6B] hover:bg-[#144A56] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Open {mod.title}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                {!isZScore && (
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenModule('icu-drugs', 'running')}
                      className="min-h-[38px] px-2 py-1.5 text-xs font-semibold text-[#354752] bg-[#F4F8F9] hover:bg-[#E6F0F2] border border-[#DCE6E8] rounded-lg transition-colors cursor-pointer"
                    >
                      Running{runningInfusions.length > 0 ? ` (${runningInfusions.length})` : ''}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenModule('icu-drugs', 'bolus')}
                      className="min-h-[38px] px-2 py-1.5 text-xs font-semibold text-[#354752] bg-[#F4F8F9] hover:bg-[#E6F0F2] border border-[#DCE6E8] rounded-lg transition-colors cursor-pointer"
                    >
                      Boluses
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenModule('icu-drugs', 'adult')}
                      className="min-h-[38px] px-2 py-1.5 text-xs font-semibold text-[#354752] bg-[#F4F8F9] hover:bg-[#E6F0F2] border border-[#DCE6E8] rounded-lg transition-colors cursor-pointer"
                    >
                      Adult Doses
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </section>

      {/* Clinical Notice & Offline Privacy Strip */}
      <section className="bg-white border border-[#D5E0E2] rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 text-xs text-[#485B66] leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-[#1A5C6B] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <strong className="text-[#132028]">100% on-device · Clinical decision support only.</strong>{' '}
            Verify every dose, concentration, and z-score independently against institutional protocols. Developed by Dr. Alok Anshu, Department of CTVS, PGIMER, Chandigarh.
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenAbout}
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#164C59] bg-[#EDF5F6] hover:bg-[#DFECEE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Info className="w-3.5 h-3.5" aria-hidden="true" />
          <span>About &amp; Disclaimer</span>
        </button>
      </section>
    </div>
  );
};
