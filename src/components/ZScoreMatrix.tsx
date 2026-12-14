import React, { useState } from 'react';
import { ChevronDown, ChevronUp, LineChart } from 'lucide-react';
import {
  STRUCTURE_GROUPS,
  Z_LEVELS,
  calcDiameterAtZ,
  type CardiacStructure,
} from '../data/daubeney';
import type { LayoutProfile } from '../utils/useViewportLayout';
import { InfoLink } from './InfoLink';

interface ZScoreMatrixProps {
  bsa: number;
  selectedStructureId: string;
  onSelectStructure: (id: string, switchToChart?: boolean) => void;
  onOpenTopic: (topicId: string) => void;
  activeLayout: LayoutProfile;
}

export function ZScoreMatrix({
  bsa,
  selectedStructureId,
  onSelectStructure,
  onOpenTopic,
  activeLayout,
}: ZScoreMatrixProps) {
  const [expandedCardId, setExpandedCardId] = useState<string | null>(selectedStructureId);

  const fmt = (val: number) => (Number.isNaN(val) ? '—' : val.toFixed(1));

  // MOBILE: Ergonomic bedside anatomical cards instead of cramped horizontal tables
  if (activeLayout === 'mobile') {
    return (
      <section id="nomogram-table" className="space-y-4">
        <div className="flex items-baseline justify-between gap-2 px-0.5">
          <div>
            <h2 className="text-[15px] font-bold text-[#132028]">
              Expected diameter by z-score
            </h2>
            <p className="text-xs text-[#5A6E78] mt-0.5">
              Tap any structure for −3 to +3 mm bands ·{' '}
              <InfoLink
                topicId="log-normal"
                label="Why bands are asymmetric"
                onOpenTopic={onOpenTopic}
                className="text-xs"
              />
            </p>
          </div>
        </div>

        {STRUCTURE_GROUPS.map((group) => (
          <div key={group.id} className="space-y-2.5">
            <h3 className="text-xs font-bold tracking-wide text-[#1A5C6B] px-0.5">
              {group.label}
            </h3>

            <div className="space-y-2">
              {group.items.map((item) => {
                const isExpanded = expandedCardId === item.id;
                const isSelected = selectedStructureId === item.id;
                const low2 = calcDiameterAtZ(item, bsa, -2);
                const mean = calcDiameterAtZ(item, bsa, 0);
                const high2 = calcDiameterAtZ(item, bsa, 2);

                return (
                  <div
                    key={item.id}
                    className={`bg-white border rounded-xl overflow-hidden transition-colors ${
                      isSelected ? 'border-[#1A5C6B]' : 'border-[#D5E0E2]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setExpandedCardId(isExpanded ? null : item.id);
                        onSelectStructure(item.id, false);
                      }}
                      className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 min-h-[60px] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-[14px] text-[#132028] leading-snug">
                          {item.name}
                        </div>
                        <div className="text-xs text-[#6B7E88] mt-0.5">
                          {item.note} · r = {item.r.toFixed(2)}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right font-mono tabular-nums">
                          <div className="text-[15px] font-semibold text-[#1A5C6B]">
                            {fmt(mean)} <span className="text-[10px] font-normal text-[#6B7E88]">mm</span>
                          </div>
                          <div className="text-[11px] text-[#5A6E78]">
                            {fmt(low2)} – {fmt(high2)}
                          </div>
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-[#5A6E78]" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#5A6E78]" />
                        )}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="px-4 pb-4 pt-2 border-t border-[#E8EFF0] bg-[#FAFDFD] space-y-3">
                        <div className="grid grid-cols-7 gap-1 text-center font-mono tabular-nums">
                          {Z_LEVELS.map((z) => {
                            const val = calcDiameterAtZ(item, bsa, z);
                            const isMean = z === 0;
                            return (
                              <div
                                key={z}
                                className={`rounded-md py-1.5 px-0.5 ${
                                  isMean
                                    ? 'bg-[#E5F2F4] text-[#154A56] font-semibold'
                                    : 'bg-white border border-[#E5ECEE] text-[#132028]'
                                }`}
                              >
                                <div className="text-[10px] text-[#6B7E88]">
                                  {z > 0 ? `+${z}` : z === 0 ? '0' : `−${Math.abs(z)}`}
                                </div>
                                <div className="text-xs mt-0.5">{fmt(val)}</div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                          <InfoLink
                            topicId={item.id}
                            label="Anatomy & echo plane"
                            onOpenTopic={onOpenTopic}
                            showIcon
                            className="min-h-[36px]"
                          />
                          <button
                            type="button"
                            onClick={() => onSelectStructure(item.id, true)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-[#1A5C6B] text-white font-medium text-xs cursor-pointer"
                          >
                            <LineChart className="w-3.5 h-3.5" />
                            <span>View curve</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </section>
    );
  }

  // DESKTOP & TABLET: High-precision clinical 8-column matrix
  const isTablet = activeLayout === 'tablet';

  const renderRow = (item: CardiacStructure) => {
    const isSelected = selectedStructureId === item.id;
    return (
      <tr
        key={item.id}
        onClick={() => onSelectStructure(item.id, false)}
        className={`group border-b border-[#EAF0F1] last:border-b-0 transition-colors cursor-pointer ${
          isSelected
            ? 'bg-[#EDF6F7]'
            : 'hover:bg-[#F7FAFA]'
        }`}
      >
        <td className={`text-left px-4 ${isTablet ? 'py-3' : 'py-2.5'}`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <div
                className={`text-[13.5px] font-semibold leading-snug ${
                  item.bonus ? 'text-[#485B66]' : 'text-[#132028]'
                }`}
              >
                {item.name}
              </div>
              <div className="text-[11.5px] text-[#6B7E88] mt-0.5 flex items-center gap-1.5 flex-wrap">
                <span className={item.bonus ? 'text-[#967339] font-medium' : ''}>
                  {item.note}
                </span>
                <span aria-hidden="true">·</span>
                <InfoLink
                  topicId={item.id}
                  label="Details"
                  onOpenTopic={onOpenTopic}
                  className="text-[11px] no-print"
                />
              </div>
            </div>
          </div>
        </td>

        {Z_LEVELS.map((z) => {
          const val = calcDiameterAtZ(item, bsa, z);
          const isMean = z === 0;
          const isRefBound = Math.abs(z) === 2;
          return (
            <td
              key={z}
              className={`text-center font-mono tabular-nums text-[13.5px] px-2.5 ${
                isTablet ? 'py-3' : 'py-2.5'
              } ${
                isMean
                  ? 'bg-[#E5F2F4] text-[#144854] font-semibold'
                  : isRefBound
                    ? 'border-l border-[#D5E1E3] text-[#1E313B]'
                    : 'text-[#354752]'
              }`}
            >
              {fmt(val)}
            </td>
          );
        })}
      </tr>
    );
  };

  return (
    <section id="nomogram-table" className="space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-0.5">
        <div className="flex items-baseline gap-2.5 flex-wrap">
          <h2 className="text-[15px] font-bold text-[#132028]">
            Expected diameter by z-score
          </h2>
          <span className="text-xs text-[#5A6E78]">
            Units in mm · Click any row to plot its nomogram curve
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs no-print">
          <InfoLink
            topicId="zscore"
            label="Reference bounds (−2 / +2)"
            onOpenTopic={onOpenTopic}
          />
          <span className="text-[#C1D0D3]" aria-hidden="true">
            ·
          </span>
          <InfoLink
            topicId="log-normal"
            label="Asymmetric intervals"
            onOpenTopic={onOpenTopic}
          />
        </div>
      </div>

      <div className="bg-white border border-[#D5E0E2] rounded-xl overflow-hidden print-clean">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-[#EFF5F5] border-b border-[#D5E0E2]">
                <th className="text-left text-[11.5px] font-bold text-[#485B66] px-4 py-3 min-w-[225px]">
                  Cardiac structure
                </th>
                {Z_LEVELS.map((z) => {
                  const isMean = z === 0;
                  const isRef = Math.abs(z) === 2;
                  const sub =
                    z === -3
                      ? '0.1%'
                      : z === -2
                        ? '2.3% ref'
                        : z === 0
                          ? 'mean'
                          : z === 2
                            ? '97.7% ref'
                            : z === 3
                              ? '99.9%'
                              : '';
                  return (
                    <th
                      key={z}
                      className={`text-center px-2.5 py-2.5 font-mono ${
                        isMean
                          ? 'bg-[#D9ECEF] text-[#144854]'
                          : isRef
                            ? 'border-l border-[#CFDCE0] text-[#132028]'
                            : 'text-[#3B4E59]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenTopic('zscore')}
                        className="inline-flex flex-col items-center hover:text-[#1A5C6B] cursor-pointer"
                        title="Explain z-score column percentiles"
                      >
                        <span className="text-[13px] font-semibold">
                          {z > 0 ? `+${z}` : z === 0 ? '0' : `−${Math.abs(z)}`}
                        </span>
                        {sub && (
                          <span className="font-sans text-[10px] font-medium text-[#6B7E88] leading-tight">
                            {sub}
                          </span>
                        )}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {STRUCTURE_GROUPS.map((group) => (
                <React.Fragment key={group.id}>
                  <tr className="bg-[#F3F7F7] border-b border-[#E1EAEA]">
                    <td
                      colSpan={8}
                      className="text-left text-[11px] font-bold tracking-wide text-[#1A5C6B] px-4 py-1.5"
                    >
                      {group.label}
                    </td>
                  </tr>
                  {group.items.map(renderRow)}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
