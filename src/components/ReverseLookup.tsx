import React from 'react';
import { Minus, Plus } from 'lucide-react';
import {
  ALL_STRUCTURES,
  calcMeanMm,
  calcZScore,
  classifyZScore,
  zToPercentile,
} from '../data/daubeney';
import type { LayoutProfile } from '../utils/useViewportLayout';
import { InfoLink } from './InfoLink';

interface ReverseLookupProps {
  selectedStructureId: string;
  measuredMm: string;
  bsa: number;
  onSelectStructure: (id: string) => void;
  onMeasuredMmChange: (val: string) => void;
  onOpenTopic: (topicId: string) => void;
  activeLayout: LayoutProfile;
}

export function ReverseLookup({
  selectedStructureId,
  measuredMm,
  bsa,
  onSelectStructure,
  onMeasuredMmChange,
  onOpenTopic,
  activeLayout,
}: ReverseLookupProps) {
  const isTouchMode = activeLayout === 'mobile' || activeLayout === 'tablet';
  const isMobile = activeLayout === 'mobile';

  const structure =
    ALL_STRUCTURES.find((s) => s.id === selectedStructureId) || ALL_STRUCTURES[0];
  const parsedMm = parseFloat(measuredMm);
  const z = bsa > 0 && parsedMm > 0 ? calcZScore(structure, bsa, parsedMm) : NaN;
  const percentile = zToPercentile(z);
  const predictedMean = bsa > 0 ? calcMeanMm(structure, bsa) : NaN;
  const classification = classifyZScore(z);

  const nudgeMm = (delta: number) => {
    const base = Number.isNaN(parsedMm) ? (Number.isNaN(predictedMean) ? 10 : predictedMean) : parsedMm;
    onMeasuredMmChange(Math.max(0.5, base + delta).toFixed(1));
  };

  // Clamp marker position between -3.5 and +3.5 on visual ruler
  const markerPercent = Number.isNaN(z)
    ? null
    : Math.min(98, Math.max(2, ((z + 3.5) / 7) * 100));

  const toneClasses =
    classification.status === 'low'
      ? 'bg-[#EAF2F8] border-[#BCD4E6] text-[#234C6C]'
      : classification.status === 'high'
        ? 'bg-[#FBF0E7] border-[#E7C6AC] text-[#8F471F]'
        : classification.status === 'normal'
          ? 'bg-[#E7F3F4] border-[#BFDDE0] text-[#154B57]'
          : 'bg-[#F5F8F8] border-[#DCE6E8] text-[#5A6E78]';

  return (
    <section
      id="z-lookup"
      className="bg-white border border-[#D5E0E2] rounded-xl p-4 sm:p-5 print-clean"
    >
      <div className="flex items-baseline justify-between gap-2 mb-3.5">
        <h2 className="text-[15px] font-bold text-[#132028]">Measurement → z-score</h2>
        <InfoLink
          topicId="zscore"
          label="Interpret z-scores"
          onOpenTopic={onOpenTopic}
          className="text-xs font-medium"
        />
      </div>

      <div className="space-y-3.5">
        {/* Structure selector */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="rev-structure" className="text-xs font-semibold text-[#3B4E59]">
              Cardiac structure
            </label>
            <InfoLink
              topicId={structure.id}
              label="Echo view"
              onOpenTopic={onOpenTopic}
              className="text-[11px]"
            />
          </div>
          <select
            id="rev-structure"
            value={structure.id}
            onChange={(e) => onSelectStructure(e.target.value)}
            className={`w-full text-sm font-medium px-3 ${
              isTouchMode ? 'min-h-[44px]' : 'h-[40px]'
            } border border-[#CFDCDF] rounded-lg bg-[#FAFDFD] text-[#132028] focus:outline-2 focus:outline-[#1A5C6B] cursor-pointer`}
          >
            {ALL_STRUCTURES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} · {item.note.replace(/[()]/g, '').trim()}
              </option>
            ))}
          </select>
        </div>

        {/* Measured diameter input */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="rev-mm" className="text-xs font-semibold text-[#3B4E59]">
              Measured diameter (mm)
            </label>
            {!Number.isNaN(predictedMean) && (
              <button
                type="button"
                onClick={() => onMeasuredMmChange(predictedMean.toFixed(1))}
                className="text-[11px] font-mono text-[#1A5C6B] hover:underline cursor-pointer"
                title="Fill with predicted mean"
              >
                Mean: {predictedMean.toFixed(1)} mm
              </button>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {isMobile && (
              <button
                type="button"
                onClick={() => nudgeMm(-0.5)}
                aria-label="Decrease measured diameter by 0.5 mm"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-[#CFDCDF] bg-[#F5F8F8] text-[#132028] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
            )}
            <input
              id="rev-mm"
              type="number"
              inputMode="decimal"
              step="0.1"
              min="0"
              value={measuredMm}
              onChange={(e) => onMeasuredMmChange(e.target.value)}
              placeholder={!Number.isNaN(predictedMean) ? `e.g. ${predictedMean.toFixed(1)}` : 'e.g. 9.0'}
              className={`w-full font-mono tabular-nums text-[15px] px-3 ${
                isTouchMode ? 'min-h-[44px]' : 'h-[40px]'
              } border border-[#CFDCDF] rounded-lg bg-[#FAFDFD] text-[#132028] focus:outline-2 focus:outline-[#1A5C6B]`}
            />
            {isMobile && (
              <button
                type="button"
                onClick={() => nudgeMm(0.5)}
                aria-label="Increase measured diameter by 0.5 mm"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-[#CFDCDF] bg-[#F5F8F8] text-[#132028] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Computed Z-Score Readout */}
        <div className={`rounded-lg border px-4 py-3 transition-colors ${toneClasses}`}>
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold opacity-80">Calculated z-score</div>
              <div className="text-2xl font-mono font-semibold tabular-nums mt-0.5">
                {Number.isNaN(z) ? '—' : `${z >= 0 ? '+' : ''}${z.toFixed(2)}`}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] font-semibold opacity-80">Percentile</div>
              <div className="text-sm font-mono font-semibold tabular-nums mt-1">
                {Number.isNaN(percentile)
                  ? '—'
                  : percentile < 0.1
                    ? '<0.1st'
                    : percentile > 99.9
                      ? '>99.9th'
                      : `${percentile.toFixed(1)}%`}
              </div>
            </div>
          </div>

          <div className="text-xs font-semibold mt-2">{classification.shortLabel}</div>
          <p className="text-[11.5px] opacity-85 mt-0.5 leading-snug">
            {classification.clinicalSummary}
          </p>

          {/* Compact Visual Z-Scale Ruler (-3 to +3) */}
          <div className="mt-3 pt-2.5 border-t border-current/15">
            <div className="relative h-2 rounded-full bg-white/80 overflow-visible border border-current/15">
              {/* Normal -2 to +2 shaded center */}
              <div
                className="absolute top-0 bottom-0 bg-[#1A5C6B]/20"
                style={{ left: '21.4%', width: '57.2%' }}
              />
              {/* Mean tick */}
              <div
                className="absolute -top-0.5 -bottom-0.5 w-0.5 bg-[#1A5C6B]/60"
                style={{ left: '50%' }}
              />
              {/* Observed marker */}
              {markerPercent !== null && (
                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-current border-2 border-white shadow-xs transition-transform duration-150"
                  style={{ left: `${markerPercent}%` }}
                />
              )}
            </div>
            <div className="flex justify-between text-[10px] font-mono opacity-75 mt-1 tabular-nums">
              <span>−3</span>
              <span>−2</span>
              <span>0</span>
              <span>+2</span>
              <span>+3</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
