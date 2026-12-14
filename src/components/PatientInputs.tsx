import React, { useEffect, useRef } from 'react';
import { AlertTriangle, Minus, Plus } from 'lucide-react';
import { BSA_RANGE, PATIENT_PRESETS } from '../data/daubeney';
import type { LayoutProfile } from '../utils/useViewportLayout';
import { InfoLink } from './InfoLink';

interface PatientInputsProps {
  weight: string;
  height: string;
  manualBsa: string;
  useManualBsa: boolean;
  bsa: number;
  onWeightChange: (val: string) => void;
  onHeightChange: (val: string) => void;
  onManualBsaChange: (val: string) => void;
  onToggleManualBsa: (checked: boolean) => void;
  onApplyPreset: (weightKg: number, heightCm: number) => void;
  onOpenTopic: (topicId: string) => void;
  activeLayout: LayoutProfile;
  autoFocusOnLoad?: boolean;
}

export function PatientInputs({
  weight,
  height,
  manualBsa,
  useManualBsa,
  bsa,
  onWeightChange,
  onHeightChange,
  onManualBsaChange,
  onToggleManualBsa,
  onApplyPreset,
  onOpenTopic,
  activeLayout,
  autoFocusOnLoad = false,
}: PatientInputsProps) {
  const weightInputRef = useRef<HTMLInputElement>(null);
  const isTouchMode = activeLayout === 'mobile' || activeLayout === 'tablet';
  const isMobile = activeLayout === 'mobile';
  const isExtrapolated = bsa > 0 && (bsa < BSA_RANGE.min || bsa > BSA_RANGE.max);

  useEffect(() => {
    if (!autoFocusOnLoad || useManualBsa) return;
    const el = weightInputRef.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    el.select();
  }, [autoFocusOnLoad, activeLayout]);

  const nudge = (current: string, delta: number, decimals: number, setter: (v: string) => void) => {
    const parsed = parseFloat(current);
    const base = Number.isNaN(parsed) ? 0 : parsed;
    const next = Math.max(0.01, base + delta);
    setter(next.toFixed(decimals));
  };

  return (
    <section
      id="patient-inputs"
      className="bg-white border border-[#D5E0E2] rounded-xl p-4 sm:p-5 print-clean"
    >
      <div className="flex items-baseline justify-between gap-2 mb-3.5">
        <h2 className="text-[15px] font-bold text-[#132028]">Patient anthropometrics</h2>
        <InfoLink
          topicId="dubois"
          label="Du Bois formula"
          onOpenTopic={onOpenTopic}
          className="text-xs font-medium"
        />
      </div>

      {/* Primary BSA Output Readout */}
      <div className="bg-[#164C59] text-white rounded-lg px-4 py-3 mb-4 flex items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-medium text-white/80">
            {useManualBsa ? 'Body Surface Area · Manual' : 'Body Surface Area · Du Bois'}
          </div>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-2xl font-mono font-semibold tabular-nums tracking-tight">
              {bsa > 0 ? bsa.toFixed(2) : '—'}
            </span>
            <span className="text-xs font-mono text-white/75">m²</span>
          </div>
        </div>
        <div className="text-right text-[11px] text-white/75 font-mono tabular-nums">
          <div>Cohort range</div>
          <div className="text-white/95">0.10 – 2.00 m²</div>
        </div>
      </div>

      {/* Inputs Grid */}
      <div className={activeLayout === 'desktop' ? 'space-y-3.5' : 'grid grid-cols-1 sm:grid-cols-2 gap-3.5'}>
        {/* Weight */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="wt-input" className="text-xs font-semibold text-[#3B4E59]">
              Weight (kg)
            </label>
            {useManualBsa && <span className="text-[11px] text-[#7B8D96]">Overridden</span>}
          </div>
          <div className="flex items-center gap-1.5">
            {isMobile && !useManualBsa && (
              <button
                type="button"
                onClick={() => nudge(weight, -0.5, 1, onWeightChange)}
                aria-label="Decrease weight by 0.5 kg"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-[#CFDCDF] bg-[#F5F8F8] text-[#132028] active:bg-[#E5EEF0] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
            )}
            <input
              ref={weightInputRef}
              id="wt-input"
              type="number"
              inputMode="decimal"
              step="0.1"
              min="0"
              autoFocus={autoFocusOnLoad && !useManualBsa}
              value={weight}
              disabled={useManualBsa}
              onChange={(e) => onWeightChange(e.target.value)}
              onFocus={(e) => e.currentTarget.select()}
              placeholder="e.g. 12.5"
              className={`w-full font-mono tabular-nums text-[15px] px-3 ${
                isTouchMode ? 'min-h-[44px]' : 'h-[40px]'
              } border border-[#CFDCDF] rounded-lg bg-[#FAFDFD] text-[#132028] focus:outline-2 focus:outline-[#1A5C6B] focus:border-[#1A5C6B] disabled:bg-[#EEF2F3] disabled:text-[#8697A0]`}
            />
            {isMobile && !useManualBsa && (
              <button
                type="button"
                onClick={() => nudge(weight, 0.5, 1, onWeightChange)}
                aria-label="Increase weight by 0.5 kg"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-[#CFDCDF] bg-[#F5F8F8] text-[#132028] active:bg-[#E5EEF0] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Height */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="ht-input" className="text-xs font-semibold text-[#3B4E59]">
              Height / Length (cm)
            </label>
            {useManualBsa && <span className="text-[11px] text-[#7B8D96]">Overridden</span>}
          </div>
          <div className="flex items-center gap-1.5">
            {isMobile && !useManualBsa && (
              <button
                type="button"
                onClick={() => nudge(height, -1, 1, onHeightChange)}
                aria-label="Decrease height by 1 cm"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-[#CFDCDF] bg-[#F5F8F8] text-[#132028] active:bg-[#E5EEF0] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
            )}
            <input
              id="ht-input"
              type="number"
              inputMode="decimal"
              step="0.5"
              min="0"
              value={height}
              disabled={useManualBsa}
              onChange={(e) => onHeightChange(e.target.value)}
              onFocus={(e) => e.currentTarget.select()}
              placeholder="e.g. 88"
              className={`w-full font-mono tabular-nums text-[15px] px-3 ${
                isTouchMode ? 'min-h-[44px]' : 'h-[40px]'
              } border border-[#CFDCDF] rounded-lg bg-[#FAFDFD] text-[#132028] focus:outline-2 focus:outline-[#1A5C6B] focus:border-[#1A5C6B] disabled:bg-[#EEF2F3] disabled:text-[#8697A0]`}
            />
            {isMobile && !useManualBsa && (
              <button
                type="button"
                onClick={() => nudge(height, 1, 1, onHeightChange)}
                aria-label="Increase height by 1 cm"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-[#CFDCDF] bg-[#F5F8F8] text-[#132028] active:bg-[#E5EEF0] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Manual BSA Override Toggle & Field */}
      <div className="mt-4 pt-3.5 border-t border-[#E8EFF0] space-y-2.5 no-print">
        <div className="flex items-center justify-between gap-2">
          <label className="inline-flex items-center gap-2 text-xs text-[#3B4E59] cursor-pointer select-none min-h-[32px]">
            <input
              type="checkbox"
              checked={useManualBsa}
              onChange={(e) => onToggleManualBsa(e.target.checked)}
              className="w-4 h-4 rounded accent-[#1A5C6B] cursor-pointer"
            />
            <span>Enter BSA directly</span>
          </label>
          <InfoLink
            topicId="manual-bsa"
            label="Why Du Bois?"
            onOpenTopic={onOpenTopic}
            className="text-xs"
          />
        </div>

        {useManualBsa && (
          <div className="flex items-center gap-1.5">
            {isMobile && (
              <button
                type="button"
                onClick={() => nudge(manualBsa, -0.05, 2, onManualBsaChange)}
                aria-label="Decrease BSA by 0.05 m²"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-[#CFDCDF] bg-[#F5F8F8] text-[#132028] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
            )}
            <input
              id="bsa-manual-input"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              value={manualBsa}
              onChange={(e) => onManualBsaChange(e.target.value)}
              onFocus={(e) => e.currentTarget.select()}
              placeholder="BSA in m² (e.g. 0.55)"
              aria-label="Manual BSA in square meters"
              className={`w-full font-mono tabular-nums text-[15px] px-3 ${
                isTouchMode ? 'min-h-[44px]' : 'h-[40px]'
              } border border-[#1A5C6B] rounded-lg bg-[#FAFDFD] text-[#132028] focus:outline-2 focus:outline-[#1A5C6B]`}
            />
            {isMobile && (
              <button
                type="button"
                onClick={() => nudge(manualBsa, 0.05, 2, onManualBsaChange)}
                aria-label="Increase BSA by 0.05 m²"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-[#CFDCDF] bg-[#F5F8F8] text-[#132028] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Extrapolation Flag */}
      {isExtrapolated && (
        <div
          role="alert"
          className="mt-3.5 bg-[#FBF2EA] border border-[#E5C6AC] rounded-lg px-3.5 py-2.5 text-xs text-[#8C461F] flex items-start gap-2"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <span className="font-semibold">Extrapolated value: </span>
            BSA ({bsa.toFixed(2)} m²) is outside the Daubeney nomogram range (0.1–2.0 m²).{' '}
            <InfoLink
              topicId="extrapolation"
              label="Learn why this matters"
              onOpenTopic={onOpenTopic}
              className="text-xs font-semibold text-[#8C461F] hover:text-[#683214]"
            />
          </div>
        </div>
      )}

      {/* Clinical Reference Presets */}
      <div className="mt-4 pt-3.5 border-t border-[#E8EFF0] no-print">
        <div className="text-[11px] font-semibold text-[#5A6E78] mb-2">Quick pediatric examples</div>
        <div className="grid grid-cols-2 gap-1.5">
          {PATIENT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPreset(preset.weightKg, preset.heightCm)}
              className={`text-left px-2.5 py-1.5 ${
                isTouchMode ? 'min-h-[40px]' : ''
              } text-xs font-medium text-[#354752] bg-[#F5F8F8] hover:bg-[#E7F1F2] hover:text-[#164C59] border border-[#DCE6E8] rounded-lg transition-colors whitespace-nowrap truncate cursor-pointer`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
