import React from 'react';
import { ArrowUpRight, Droplets, Trash2 } from 'lucide-react';
import {
  calcConcentrationBasePerMl,
  formatDose,
  formatRate,
  fromBasePerMin,
  getDoseStatus,
  INFUSION_DRUGS,
  needsWeight,
  RunningInfusionItem,
} from '../../data/icuDrugs';
import { usePatient } from '../../context/PatientContext';

interface RunningInfusionsTabProps {
  onLoadIntoCalculator: (item: RunningInfusionItem) => void;
  onGoToInfusions: () => void;
}

export const RunningInfusionsTab: React.FC<RunningInfusionsTabProps> = ({
  onLoadIntoCalculator,
  onGoToInfusions,
}) => {
  const {
    weightKg,
    runningInfusions,
    updateRunningRate,
    removeRunningInfusion,
    clearRunningInfusions,
    totalRunningRateMlHr,
  } = usePatient();

  return (
    <div className="space-y-5">
      {/* Total Fluid Summary Strip */}
      <section className="bg-white border border-[#D5E0E2] rounded-xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
          <div>
            <h2 className="text-sm font-bold tracking-tight text-[#132028] flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-[#1A5C6B]" aria-hidden="true" />
              <span>Running Infusions Board</span>
            </h2>
            <p className="text-xs text-[#5A6E78] mt-0.5">
              Edit each pump&apos;s ml/hr to read back the delivered dose. Doses update live with patient weight.
            </p>
          </div>
          {runningInfusions.length > 0 && (
            <button
              type="button"
              onClick={clearRunningInfusions}
              className="text-xs font-semibold text-[#5A6E78] hover:text-[#B91C1C] transition-colors cursor-pointer px-2.5 py-1.5"
            >
              Clear all pumps
            </button>
          )}
        </div>

        {runningInfusions.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <div className="rounded-lg bg-[#EDF5F6] border border-[#C6DCE0] px-3.5 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#485B66]">
                Total infusion rate
              </div>
              <div className="mt-0.5 font-mono text-xl font-extrabold text-[#132028] tabular-nums">
                {formatRate(totalRunningRateMlHr)} <span className="text-xs font-semibold text-[#1A5C6B]">ml/hr</span>
              </div>
            </div>

            <div className="rounded-lg bg-[#F7FAFA] border border-[#D5E0E2] px-3.5 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#485B66]">
                Over 24 hours
              </div>
              <div className="mt-0.5 font-mono text-xl font-extrabold text-[#132028] tabular-nums">
                {formatRate(totalRunningRateMlHr * 24)} <span className="text-xs font-semibold text-[#5A6E78]">ml/24 hr</span>
              </div>
            </div>

            <div className="rounded-lg bg-[#F7FAFA] border border-[#D5E0E2] px-3.5 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#485B66]">
                Fluid per kg
              </div>
              <div className="mt-0.5 font-mono text-xl font-extrabold text-[#132028] tabular-nums">
                {weightKg > 0 ? (
                  <>
                    {formatRate(totalRunningRateMlHr / weightKg)}{' '}
                    <span className="text-xs font-semibold text-[#5A6E78]">ml/kg/hr</span>
                  </>
                ) : (
                  <span className="text-sm font-medium text-[#5A6E78]">Enter weight</span>
                )}
              </div>
            </div>
          </div>
        )}

        {runningInfusions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#CBD8DC] bg-[#F8FAFB] px-5 py-8 text-center space-y-3">
            <p className="text-sm font-semibold text-[#354752]">No running infusions added yet</p>
            <p className="text-xs text-[#5A6E78] max-w-md mx-auto">
              Configure a syringe on the Infusions tab and click &ldquo;Add to running infusions&rdquo; to track active pump rates and total 24-hour fluid load.
            </p>
            <button
              type="button"
              onClick={onGoToInfusions}
              className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1A5C6B] hover:bg-[#144A56] rounded-lg transition-colors cursor-pointer"
            >
              Open Infusion Calculator
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#E8EFF0] border-t border-[#E8EFF0]">
            {runningInfusions.map((item) => {
              const drug = INFUSION_DRUGS[item.drugId] ?? INFUSION_DRUGS[INFUSION_DRUGS.length - 1];
              const conc = calcConcentrationBasePerMl(item.amount, item.amountUnit, item.volumeMl);
              const rateNum = parseFloat(item.rateMlHr) || 0;
              const weightOk = !needsWeight(item.doseUnit) || weightKg > 0;
              const dose = weightOk && conc > 0 ? fromBasePerMin((rateNum * conc) / 60, item.doseUnit, weightKg) : NaN;
              const status = weightOk ? getDoseStatus(dose, drug, item.doseUnit, weightKg) : null;

              const statusColor =
                status?.code === 'hi'
                  ? 'text-[#B91C1C]'
                  : status?.code === 'hiu' || status?.code === 'lo'
                    ? 'text-[#92400E]'
                    : 'text-[#0F5B58]';

              return (
                <div
                  key={item.uid}
                  className="py-3.5 grid grid-cols-1 md:grid-cols-[minmax(0,1.4fr)_130px_minmax(0,1.1fr)_auto] gap-3 items-center"
                >
                  {/* Drug & dilution (click to reload into calculator) */}
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onLoadIntoCalculator(item)}
                      className="inline-flex items-center gap-1 text-left text-sm font-bold text-[#132028] hover:text-[#1A5C6B] transition-colors cursor-pointer group"
                    >
                      <span className="underline decoration-[#CBD8DC] group-hover:decoration-[#1A5C6B] underline-offset-3">
                        {item.name}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#5A6E78] group-hover:text-[#1A5C6B] shrink-0" />
                    </button>
                    <div className="text-xs font-mono text-[#5A6E78] mt-0.5 tabular-nums">
                      {formatDose(item.amount)} {item.amountUnit} / {formatDose(item.volumeMl)} ml
                    </div>
                  </div>

                  {/* Inline pump rate input */}
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      inputMode="decimal"
                      step="any"
                      min="0"
                      aria-label={`${item.name} pump rate in ml/hr`}
                      value={item.rateMlHr}
                      onChange={(e) => updateRunningRate(item.uid, e.target.value)}
                      className="w-24 min-h-[44px] px-2.5 py-1.5 font-mono text-base font-bold text-[#132028] bg-[#F8FAFB] border border-[#CBD8DC] rounded-lg focus:outline-none focus:border-[#1A5C6B] focus:bg-white tabular-nums"
                    />
                    <span className="text-xs font-mono font-medium text-[#5A6E78]">ml/hr</span>
                  </div>

                  {/* Readback dose + explicit status text */}
                  <div>
                    <div className={`font-mono text-base font-bold tabular-nums ${statusColor}`}>
                      {weightOk ? formatDose(dose) : 'Needs weight'}{' '}
                      <span className="text-xs font-medium text-[#5A6E78]">{item.doseUnit}</span>
                    </div>
                    {status && (
                      <div className={`text-[11.5px] font-semibold mt-0.5 ${statusColor}`}>
                        {status.label}
                      </div>
                    )}
                  </div>

                  {/* Remove pump */}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeRunningInfusion(item.uid)}
                      aria-label={`Remove ${item.name}`}
                      className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#DCE6E8] text-[#5A6E78] hover:text-[#B91C1C] hover:border-[#FECACA] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
