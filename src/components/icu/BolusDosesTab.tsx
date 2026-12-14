import React, { useMemo, useState } from 'react';
import { AlertTriangle, Syringe } from 'lucide-react';
import {
  BOLUS_DRUGS,
  BOLUS_GROUPS,
  calcBolusDose,
  formatDose,
  formatRate,
  getBolusCap,
} from '../../data/icuDrugs';
import { usePatient } from '../../context/PatientContext';

export const BolusDosesTab: React.FC = () => {
  const { weightKg } = usePatient();

  const [bolusId, setBolusId] = useState<number>(0);
  const [dosePerKgStr, setDosePerKgStr] = useState<string>(String(BOLUS_DRUGS[0].usualPerKg[0]));
  const [stockStr, setStockStr] = useState<string>(String(BOLUS_DRUGS[0].defaultStockPerMl));

  const drug = BOLUS_DRUGS[bolusId] ?? BOLUS_DRUGS[0];

  const handleSelectDrug = (nextId: number) => {
    const next = BOLUS_DRUGS[nextId] ?? BOLUS_DRUGS[0];
    setBolusId(next.id);
    setDosePerKgStr(String(next.usualPerKg[0]));
    setStockStr(String(next.defaultStockPerMl));
  };

  const dosePerKg = parseFloat(dosePerKgStr);
  const stockPerMl = parseFloat(stockStr);

  const calc = useMemo(() => {
    if (!(weightKg > 0) || !Number.isFinite(dosePerKg) || dosePerKg < 0) return null;
    return calcBolusDose(drug, dosePerKg, weightKg);
  }, [drug, dosePerKg, weightKg]);

  const drawUpMl = useMemo(() => {
    if (!calc || !(stockPerMl > 0)) return NaN;
    return calc.finalDose / stockPerMl;
  }, [calc, stockPerMl]);

  const isOutOfRange =
    Number.isFinite(dosePerKg) &&
    dosePerKg > 0 &&
    (dosePerKg < drug.usualPerKg[0] * 0.999 || dosePerKg > drug.usualPerKg[1] * 1.001);

  const capVal = getBolusCap(drug, weightKg);
  const usualLoTotal =
    weightKg > 0 ? Math.min(drug.usualPerKg[0] * weightKg, capVal ?? Infinity) : NaN;
  const usualHiTotal =
    weightKg > 0 ? Math.min(drug.usualPerKg[1] * weightKg, capVal ?? Infinity) : NaN;

  const groupDrugs = useMemo(
    () => BOLUS_DRUGS.filter((d) => d.group === drug.group),
    [drug.group]
  );

  return (
    <div className="space-y-6">
      {/* Main Bolus Calculator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Left: Drug & Stock Inputs */}
        <section className="bg-white border border-[#D5E0E2] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E8EFF0]">
            <h2 className="text-sm font-bold tracking-tight text-[#132028] flex items-center gap-1.5">
              <Syringe className="w-4 h-4 text-[#1A5C6B]" aria-hidden="true" />
              <span>Weight-Based Bolus &amp; Intermittent Doses</span>
            </h2>
            <span className="text-xs font-medium text-[#5A6E78]">{drug.group}</span>
          </div>

          <div>
            <label htmlFor="icu-bolus-drug" className="block text-xs font-semibold text-[#354752] mb-1.5">
              Drug
            </label>
            <select
              id="icu-bolus-drug"
              value={bolusId}
              onChange={(e) => handleSelectDrug(Number(e.target.value))}
              className="w-full min-h-[44px] px-3 py-2 text-sm font-medium text-[#132028] bg-[#F8FAFB] border border-[#CBD8DC] rounded-lg focus:outline-none focus:border-[#1A5C6B] focus:bg-white"
            >
              {BOLUS_GROUPS.map((group) => (
                <optgroup key={group} label={group}>
                  {BOLUS_DRUGS.filter((d) => d.group === group).map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="icu-bolus-pk" className="block text-xs font-semibold text-[#354752] mb-1.5">
                Dose ({drug.unit}/kg)
              </label>
              <input
                id="icu-bolus-pk"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={dosePerKgStr}
                onChange={(e) => setDosePerKgStr(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 font-mono text-base font-bold text-[#132028] bg-[#F8FAFB] border border-[#CBD8DC] rounded-lg focus:outline-none focus:border-[#1A5C6B] focus:bg-white tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="icu-bolus-stock" className="block text-xs font-semibold text-[#354752] mb-1.5">
                Stock ({drug.unit}/ml)
              </label>
              <input
                id="icu-bolus-stock"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={stockStr}
                onChange={(e) => setStockStr(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 font-mono text-base font-bold text-[#132028] bg-[#F8FAFB] border border-[#CBD8DC] rounded-lg focus:outline-none focus:border-[#1A5C6B] focus:bg-white tabular-nums"
              />
            </div>
          </div>

          {drug.note && (
            <div className="text-xs text-[#354752] bg-[#F4F8F9] border border-[#DCE6E8] rounded-lg px-3 py-2.5 leading-relaxed">
              <span className="font-semibold text-[#164C59]">Clinical note:</span> {drug.note}
            </div>
          )}
        </section>

        {/* Right: Calculated Dose, Auto-Cap & Volume to Draw Up */}
        <section className="bg-white border border-[#C6D8DC] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E8EFF0]">
            <h2 className="text-sm font-bold tracking-tight text-[#132028]">
              Calculated Bolus &amp; Volume
            </h2>
            <span className="text-xs font-mono text-[#5A6E78] tabular-nums">
              {weightKg > 0 ? `${weightKg} kg` : 'No weight'}
            </span>
          </div>

          {!(weightKg > 0) ? (
            <div className="flex items-center gap-2 px-3 py-3 rounded-lg bg-[#FFFBEB] border border-[#F5D08A] text-[#92400E] text-xs font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Enter patient weight above to calculate bolus doses and draw-up volumes.</span>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3.5">
                <div className="rounded-xl bg-[#EDF5F6] border border-[#C6DCE0] p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-[#485B66]">
                    Dose to give
                  </div>
                  <div className="mt-1 font-mono text-2xl sm:text-3xl font-extrabold text-[#132028] tabular-nums leading-tight">
                    {calc ? formatDose(calc.finalDose) : '—'}{' '}
                    <span className="text-sm font-semibold text-[#1A5C6B]">{drug.unit}</span>
                  </div>
                </div>

                <div className="rounded-xl bg-[#F4F8F9] border border-[#D5E0E2] p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-[#485B66]">
                    Draw up
                  </div>
                  <div className="mt-1 font-mono text-2xl sm:text-3xl font-extrabold text-[#132028] tabular-nums leading-tight">
                    {Number.isFinite(drawUpMl) ? formatRate(drawUpMl) : '—'}{' '}
                    <span className="text-sm font-semibold text-[#1A5C6B]">ml</span>
                  </div>
                </div>
              </div>

              {calc?.capped && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#FFFBEB] border border-[#F5D08A] text-[#92400E] text-xs font-semibold">
                  <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    Capped at maximum single dose {formatDose(calc.cap ?? 0)} {drug.unit} (weight-based calculation was{' '}
                    {formatDose(calc.raw)} {drug.unit}).
                  </span>
                </div>
              )}

              {isOutOfRange && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#FFFBEB] border border-[#F5D08A] text-[#92400E] text-xs font-semibold">
                  <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    Dose per kg ({formatDose(dosePerKg)}) is outside the usual {formatDose(drug.usualPerKg[0])}–
                    {formatDose(drug.usualPerKg[1])} {drug.unit}/kg range.
                  </span>
                </div>
              )}

              <dl className="divide-y divide-[#E8EFF0] text-xs sm:text-[13px] border-t border-b border-[#E8EFF0]">
                <div className="py-2 flex flex-wrap justify-between gap-2">
                  <dt className="font-semibold text-[#485B66]">Usual per kg</dt>
                  <dd className="font-mono font-medium text-[#132028] tabular-nums">
                    {drug.usualPerKg[0] === drug.usualPerKg[1]
                      ? `${formatDose(drug.usualPerKg[0])} ${drug.unit}/kg`
                      : `${formatDose(drug.usualPerKg[0])}–${formatDose(drug.usualPerKg[1])} ${drug.unit}/kg → ${formatDose(usualLoTotal)}–${formatDose(usualHiTotal)} ${drug.unit}`}
                  </dd>
                </div>

                {capVal != null && (
                  <div className="py-2 flex flex-wrap justify-between gap-2">
                    <dt className="font-semibold text-[#485B66]">Max single dose</dt>
                    <dd className="font-mono font-medium text-[#132028] tabular-nums">
                      {formatDose(capVal)} {drug.unit}
                      {Array.isArray(drug.cap)
                        ? weightKg >= 40
                          ? ' (adult, ≥40 kg)'
                          : ` (child; adult ${drug.cap[1]} ${drug.unit})`
                        : ''}
                    </dd>
                  </div>
                )}

                <div className="py-2 flex flex-wrap justify-between gap-2">
                  <dt className="font-semibold text-[#485B66]">Administration</dt>
                  <dd className="text-[#132028] text-right max-w-[46ch]">{drug.frequency}</dd>
                </div>

                {drug.dosesPerDay && calc && (
                  <div className="py-2 flex flex-wrap justify-between gap-2">
                    <dt className="font-semibold text-[#485B66]">Daily total ({drug.dosesPerDay} doses)</dt>
                    <dd className="font-mono font-semibold text-[#164C59] tabular-nums">
                      {formatDose(calc.finalDose * drug.dosesPerDay)} {drug.unit}/day
                    </dd>
                  </div>
                )}
              </dl>
            </>
          )}
        </section>
      </div>

      {/* Whole Group At This Weight Table */}
      <section className="bg-white border border-[#D5E0E2] rounded-xl p-4 sm:p-5">
        <div className="mb-3">
          <h3 className="text-sm font-bold tracking-tight text-[#132028]">
            {drug.group} at {weightKg > 0 ? `${weightKg} kg` : '—'}
          </h3>
          <p className="text-xs text-[#5A6E78] mt-0.5">
            Default dose per kg and standard stock strength, with maximum single-dose caps applied. Tap any row to edit.
          </p>
        </div>

        {!(weightKg > 0) ? (
          <p className="text-xs text-[#5A6E78] py-4">Enter patient weight above to view the group summary table.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#D5E0E2] text-left text-xs text-[#5A6E78]">
                  <th className="py-2 pr-3 font-semibold">Drug</th>
                  <th className="py-2 px-3 font-semibold text-right">Dose</th>
                  <th className="py-2 pl-3 font-semibold text-right">Volume</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3F4]">
                {groupDrugs.map((item) => {
                  const res = calcBolusDose(item, item.usualPerKg[0], weightKg);
                  const active = item.id === drug.id;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => handleSelectDrug(item.id)}
                      className={`cursor-pointer transition-colors ${
                        active ? 'bg-[#EDF5F6]' : 'hover:bg-[#F7FAFA]'
                      }`}
                    >
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold text-[#132028]">{item.name}</div>
                        <div className="text-xs text-[#5A6E78] font-mono tabular-nums">
                          {formatDose(item.usualPerKg[0])} {item.unit}/kg · {formatDose(item.defaultStockPerMl)}{' '}
                          {item.unit}/ml
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono font-semibold text-[#132028] text-right whitespace-nowrap tabular-nums">
                        {formatDose(res.finalDose)} {item.unit}
                        {res.capped && (
                          <span className="ml-1.5 text-[11px] font-sans font-semibold text-[#92400E]">
                            (max)
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 pl-3 font-mono font-bold text-[#164C59] text-right whitespace-nowrap tabular-nums">
                        {formatRate(res.finalDose / item.defaultStockPerMl)} ml
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
