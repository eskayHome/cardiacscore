import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  Plus,
  RotateCcw,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import {
  AMOUNT_FACTORS,
  calcConcentrationBasePerMl,
  calcSyringeBuilderAmount,
  defaultBuilderTarget,
  DoseUnit,
  FAMILY_AMOUNT_UNITS,
  FAMILY_DOSE_UNITS,
  formatDose,
  formatRate,
  fromBasePerMin,
  generateTitrationSteps,
  getDoseStatus,
  getRangeInUnit,
  INFUSION_DRUGS,
  INFUSION_GROUPS,
  needsWeight,
  RunningInfusionItem,
  sigDigits,
  toBasePerMin,
  UNIT_FAMILY,
} from '../../data/icuDrugs';
import { usePatient } from '../../context/PatientContext';

export interface LoadedPumpSeed {
  token: number;
  drugId: number;
  amount: number;
  amountUnit: 'mg' | 'mcg' | 'g' | 'U' | 'mmol';
  volumeMl: number;
  doseUnit: DoseUnit;
  rateMlHr: string;
}

interface InfusionCalculatorTabProps {
  loadedSeed: LoadedPumpSeed | null;
  onJumpToRunning: () => void;
}

export const InfusionCalculatorTab: React.FC<InfusionCalculatorTabProps> = ({
  loadedSeed,
  onJumpToRunning,
}) => {
  const { weightKg, addRunningInfusion } = usePatient();

  const [drugId, setDrugId] = useState<number>(0);
  const [amountStr, setAmountStr] = useState<string>(String(INFUSION_DRUGS[0].defaultAmount));
  const [amountUnit, setAmountUnit] = useState<'mg' | 'mcg' | 'g' | 'U' | 'mmol'>(
    INFUSION_DRUGS[0].defaultAmountUnit
  );
  const [volumeStr, setVolumeStr] = useState<string>(String(INFUSION_DRUGS[0].defaultVolumeMl));
  const [doseUnit, setDoseUnit] = useState<DoseUnit>(INFUSION_DRUGS[0].defaultDoseUnit);

  const [lastEdited, setLastEdited] = useState<'dose' | 'rate'>('dose');
  const [doseStr, setDoseStr] = useState<string>('0.01');
  const [rateStr, setRateStr] = useState<string>('');
  const [builderTargetStr, setBuilderTargetStr] = useState<string>(() =>
    defaultBuilderTarget(INFUSION_DRUGS[0], INFUSION_DRUGS[0].defaultDoseUnit, 12.5)
  );
  const [justAddedName, setJustAddedName] = useState<string | null>(null);

  const drug = INFUSION_DRUGS[drugId] ?? INFUSION_DRUGS[0];
  const family = UNIT_FAMILY[amountUnit] ?? 'm';
  const amountNum = parseFloat(amountStr);
  const volumeNum = parseFloat(volumeStr);
  const concBasePerMl = calcConcentrationBasePerMl(amountNum, amountUnit, volumeNum);
  const weightOk = !needsWeight(doseUnit) || weightKg > 0;

  // Apply external seed when user clicks a running pump to reload it
  useEffect(() => {
    if (!loadedSeed) return;
    const targetDrug = INFUSION_DRUGS[loadedSeed.drugId] ?? INFUSION_DRUGS[INFUSION_DRUGS.length - 1];
    setDrugId(targetDrug.id);
    setAmountStr(String(loadedSeed.amount));
    setAmountUnit(loadedSeed.amountUnit);
    setVolumeStr(String(loadedSeed.volumeMl));
    setDoseUnit(loadedSeed.doseUnit);
    setRateStr(loadedSeed.rateMlHr);
    setLastEdited('rate');
    setBuilderTargetStr(defaultBuilderTarget(targetDrug, loadedSeed.doseUnit, weightKg));
  }, [loadedSeed, weightKg]);

  // Synchronize the opposite field whenever concentration, unit, weight, or active field changes
  useEffect(() => {
    if (!(concBasePerMl > 0) || !weightOk) return;
    if (lastEdited === 'dose') {
      if (doseStr.trim() === '') {
        setRateStr('');
        return;
      }
      const dVal = parseFloat(doseStr);
      if (Number.isFinite(dVal) && dVal >= 0) {
        const computedRate = (toBasePerMin(dVal, doseUnit, weightKg) * 60) / concBasePerMl;
        setRateStr(formatRate(computedRate));
      }
    } else {
      if (rateStr.trim() === '') {
        setDoseStr('');
        return;
      }
      const rVal = parseFloat(rateStr);
      if (Number.isFinite(rVal) && rVal >= 0) {
        const computedDose = fromBasePerMin((rVal * concBasePerMl) / 60, doseUnit, weightKg);
        setDoseStr(formatDose(computedDose));
      }
    }
  }, [concBasePerMl, weightOk, lastEdited, doseStr, rateStr, doseUnit, weightKg]);

  const handleSelectDrug = (nextId: number) => {
    const nextDrug = INFUSION_DRUGS[nextId] ?? INFUSION_DRUGS[0];
    setDrugId(nextDrug.id);
    setAmountStr(String(nextDrug.defaultAmount));
    setAmountUnit(nextDrug.defaultAmountUnit);
    setVolumeStr(String(nextDrug.defaultVolumeMl));
    setDoseUnit(nextDrug.defaultDoseUnit);
    setLastEdited('dose');
    const nextRange = getRangeInUnit(nextDrug, nextDrug.defaultDoseUnit, weightKg);
    setDoseStr(nextRange ? String(sigDigits(nextRange.lo, 3)) : '');
    setRateStr('');
    setBuilderTargetStr(defaultBuilderTarget(nextDrug, nextDrug.defaultDoseUnit, weightKg));
    setJustAddedName(null);
  };

  const handleDoseUnitChange = (nextUnit: DoseUnit) => {
    const prevUnit = doseUnit;
    const currentDose = parseFloat(doseStr);
    setDoseUnit(nextUnit);
    if (
      lastEdited === 'dose' &&
      Number.isFinite(currentDose) &&
      currentDose > 0 &&
      ((!needsWeight(prevUnit) && !needsWeight(nextUnit)) || weightKg > 0)
    ) {
      const converted = fromBasePerMin(toBasePerMin(currentDose, prevUnit, weightKg), nextUnit, weightKg);
      setDoseStr(formatDose(converted));
    }
    setBuilderTargetStr(defaultBuilderTarget(drug, nextUnit, weightKg));
  };

  const parsedDose = parseFloat(doseStr);
  const parsedRate = parseFloat(rateStr);
  const doseStatus = useMemo(
    () => (weightOk ? getDoseStatus(parsedDose, drug, doseUnit, weightKg) : null),
    [weightOk, parsedDose, drug, doseUnit, weightKg]
  );

  const usualRange = useMemo(
    () => getRangeInUnit(drug, doseUnit, weightKg),
    [drug, doseUnit, weightKg]
  );

  const titrationRows = useMemo(
    () => generateTitrationSteps(drug, doseUnit, concBasePerMl, weightKg),
    [drug, doseUnit, concBasePerMl, weightKg]
  );

  const builderTargetNum = parseFloat(builderTargetStr);
  const builderNeedAmount = useMemo(
    () => calcSyringeBuilderAmount(builderTargetNum, doseUnit, amountUnit, volumeNum, weightKg),
    [builderTargetNum, doseUnit, amountUnit, volumeNum, weightKg]
  );

  const concentrationLabel = useMemo(() => {
    if (!(concBasePerMl > 0)) return 'Enter syringe amount and volume';
    const perMlInSelected = formatDose(concBasePerMl / AMOUNT_FACTORS[amountUnit]);
    const secondary =
      family === 'm'
        ? ` (${formatDose(concBasePerMl)} mcg/ml)`
        : family === 'u'
          ? ` (${formatDose(concBasePerMl * 1000)} mU/ml)`
          : '';
    return `= ${perMlInSelected} ${amountUnit}/ml${secondary}`;
  }, [concBasePerMl, amountUnit, family]);

  const handleAddToRunning = () => {
    if (!(parsedRate > 0) || !(amountNum > 0) || !(volumeNum > 0)) return;
    const item: Omit<RunningInfusionItem, 'uid'> = {
      drugId: drug.id,
      name: drug.name,
      amount: amountNum,
      amountUnit,
      volumeMl: volumeNum,
      doseUnit,
      rateMlHr: formatRate(parsedRate),
    };
    addRunningInfusion(item);
    setJustAddedName(drug.name);
  };

  const handleApplyBuiltSyringe = () => {
    if (!(builderNeedAmount > 0)) return;
    setAmountStr(String(sigDigits(builderNeedAmount, 3)));
    setLastEdited('dose');
  };

  const handleSelectTitrationStep = (stepDose: number) => {
    setLastEdited('dose');
    setDoseStr(formatDose(stepDose));
  };

  const oneMlHrDose =
    concBasePerMl > 0 && weightOk ? fromBasePerMin(concBasePerMl / 60, doseUnit, weightKg) : NaN;

  const loadingSummary = useMemo(() => {
    if (!drug.loadingDose || !(weightKg > 0) || !(concBasePerMl > 0)) return null;
    const [qtyPerKg, ldUnit, suffix] = drug.loadingDose;
    const totalInBase = qtyPerKg * weightKg * AMOUNT_FACTORS[ldUnit];
    const totalInUnit = totalInBase / AMOUNT_FACTORS[ldUnit];
    const volumeFromSyringe = totalInBase / concBasePerMl;
    return {
      spec: `${qtyPerKg} ${ldUnit}${suffix}`,
      total: `${formatDose(totalInUnit)} ${ldUnit}`,
      volumeMl: `${formatRate(volumeFromSyringe)} ml`,
    };
  }, [drug, weightKg, concBasePerMl]);

  return (
    <div className="space-y-6">
      {/* Primary Bidirectional Calculator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Left: Drug & Concentration Setup */}
        <section className="bg-white border border-[#D5E0E2] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E8EFF0]">
            <h2 className="text-sm font-bold tracking-tight text-[#132028]">
              1. Drug &amp; Syringe Dilution
            </h2>
            <span className="text-xs font-medium text-[#5A6E78]">{drug.group}</span>
          </div>

          {/* Drug selector */}
          <div>
            <label htmlFor="icu-infusion-drug" className="block text-xs font-semibold text-[#354752] mb-1.5">
              Drug
            </label>
            <select
              id="icu-infusion-drug"
              value={drugId}
              onChange={(e) => handleSelectDrug(Number(e.target.value))}
              className="w-full min-h-[44px] px-3 py-2 text-sm font-medium text-[#132028] bg-[#F8FAFB] border border-[#CBD8DC] rounded-lg focus:outline-none focus:border-[#1A5C6B] focus:bg-white transition-colors"
            >
              {INFUSION_GROUPS.map((group) => (
                <optgroup key={group} label={group}>
                  {INFUSION_DRUGS.filter((d) => d.group === group).map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          {/* Syringe / Bag Concentration */}
          <div>
            <label className="block text-xs font-semibold text-[#354752] mb-1.5">
              Syringe / Bag Concentration (editable)
            </label>
            <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,0.85fr)_auto_minmax(0,1fr)_auto] gap-2 items-center">
              <input
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                aria-label="Drug amount"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                className="w-full min-h-[44px] px-2.5 py-2 font-mono text-sm font-semibold text-[#132028] bg-[#F8FAFB] border border-[#CBD8DC] rounded-lg focus:outline-none focus:border-[#1A5C6B] focus:bg-white tabular-nums"
              />
              <select
                aria-label="Amount unit"
                value={amountUnit}
                onChange={(e) => setAmountUnit(e.target.value as 'mg' | 'mcg' | 'g' | 'U' | 'mmol')}
                className="w-full min-h-[44px] px-2 py-2 text-sm font-semibold text-[#132028] bg-[#F8FAFB] border border-[#CBD8DC] rounded-lg focus:outline-none focus:border-[#1A5C6B] focus:bg-white"
              >
                {FAMILY_AMOUNT_UNITS[family].map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
              <span className="text-xs font-semibold text-[#5A6E78]">in</span>
              <input
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                aria-label="Diluent volume in ml"
                value={volumeStr}
                onChange={(e) => setVolumeStr(e.target.value)}
                className="w-full min-h-[44px] px-2.5 py-2 font-mono text-sm font-semibold text-[#132028] bg-[#F8FAFB] border border-[#CBD8DC] rounded-lg focus:outline-none focus:border-[#1A5C6B] focus:bg-white tabular-nums"
              />
              <span className="text-xs font-semibold text-[#5A6E78]">ml</span>
            </div>
            <div className="mt-1.5 text-xs font-mono text-[#1A5C6B] font-medium tabular-nums">
              {concentrationLabel}
            </div>
          </div>

          {/* Dose unit selector */}
          <div>
            <label htmlFor="icu-dose-unit" className="block text-xs font-semibold text-[#354752] mb-1.5">
              Dose Unit
            </label>
            <select
              id="icu-dose-unit"
              value={doseUnit}
              onChange={(e) => handleDoseUnitChange(e.target.value as DoseUnit)}
              className="w-full min-h-[44px] px-3 py-2 text-sm font-mono font-medium text-[#132028] bg-[#F8FAFB] border border-[#CBD8DC] rounded-lg focus:outline-none focus:border-[#1A5C6B] focus:bg-white"
            >
              {FAMILY_DOSE_UNITS[family].map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>

          {/* Clinical note */}
          {drug.note && (
            <div className="text-xs text-[#354752] bg-[#F4F8F9] border border-[#DCE6E8] rounded-lg px-3 py-2.5 leading-relaxed">
              <span className="font-semibold text-[#164C59]">Clinical note:</span> {drug.note}
            </div>
          )}
        </section>

        {/* Right: Bidirectional Dose ↔ Pump Rate Panel */}
        <section className="bg-white border border-[#C6D8DC] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E8EFF0]">
            <h2 className="text-sm font-bold tracking-tight text-[#132028]">
              2. Dose ↔ Pump Rate
            </h2>
            <span className="text-xs text-[#5A6E78]">Type in either field</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Dose box */}
            <div
              className={`rounded-xl p-3 border transition-colors ${
                lastEdited === 'dose'
                  ? 'bg-[#EDF5F6] border-[#1A5C6B]'
                  : 'bg-[#F8FAFB] border-[#D5E0E2]'
              }`}
            >
              <label htmlFor="icu-dose-input" className="block text-xs font-semibold text-[#354752] mb-1">
                Dose
              </label>
              <input
                id="icu-dose-input"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={doseStr}
                onChange={(e) => {
                  setLastEdited('dose');
                  setDoseStr(e.target.value);
                  setJustAddedName(null);
                }}
                placeholder="0.00"
                className="w-full min-h-[48px] px-2.5 py-1.5 font-mono text-2xl font-bold text-[#132028] bg-white border border-[#CBD8DC] rounded-lg focus:outline-none focus:border-[#1A5C6B] tabular-nums"
              />
              <div className="mt-1.5 text-xs font-mono font-semibold text-[#1A5C6B]">{doseUnit}</div>
            </div>

            {/* Pump Rate box */}
            <div
              className={`rounded-xl p-3 border transition-colors ${
                lastEdited === 'rate'
                  ? 'bg-[#EDF5F6] border-[#1A5C6B]'
                  : 'bg-[#F8FAFB] border-[#D5E0E2]'
              }`}
            >
              <label htmlFor="icu-rate-input" className="block text-xs font-semibold text-[#354752] mb-1">
                Pump Rate
              </label>
              <input
                id="icu-rate-input"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={rateStr}
                onChange={(e) => {
                  setLastEdited('rate');
                  setRateStr(e.target.value);
                  setJustAddedName(null);
                }}
                placeholder="0.0"
                className="w-full min-h-[48px] px-2.5 py-1.5 font-mono text-2xl font-bold text-[#132028] bg-white border border-[#CBD8DC] rounded-lg focus:outline-none focus:border-[#1A5C6B] tabular-nums"
              />
              <div className="mt-1.5 text-xs font-mono font-semibold text-[#1A5C6B]">ml/hr</div>
            </div>
          </div>

          {/* Explicit Clinical Range Safety Indicator */}
          {!weightOk ? (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#FFFBEB] border border-[#F5D08A] text-[#92400E] text-xs font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Enter patient weight above to calculate weight-indexed doses.</span>
            </div>
          ) : doseStatus ? (
            <div
              className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold ${
                doseStatus.code === 'ok'
                  ? 'bg-[#EDF7F6] border-[#B4DCD7] text-[#0F5B58]'
                  : doseStatus.code === 'hi'
                    ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                    : 'bg-[#FFFBEB] border-[#F5D08A] text-[#92400E]'
              }`}
            >
              {doseStatus.code === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : doseStatus.code === 'hi' ? (
                <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{doseStatus.label}</span>
            </div>
          ) : null}

          {/* Structured Readout List */}
          <dl className="divide-y divide-[#E8EFF0] text-xs sm:text-[13px] border-t border-b border-[#E8EFF0]">
            {usualRange && (
              <div className="py-2 flex flex-wrap justify-between gap-2">
                <dt className="font-semibold text-[#485B66]">Usual range</dt>
                <dd className="font-mono font-medium text-[#132028] tabular-nums">
                  {formatDose(usualRange.lo)}–{formatDose(usualRange.hi)} {doseUnit}
                  {usualRange.max != null && usualRange.max > usualRange.hi * 1.0001
                    ? ` · max ${formatDose(usualRange.max)}`
                    : ''}
                </dd>
              </div>
            )}
            {Number.isFinite(oneMlHrDose) && (
              <div className="py-2 flex flex-wrap justify-between gap-2">
                <dt className="font-semibold text-[#485B66]">1 ml/hr equals</dt>
                <dd className="font-mono font-medium text-[#132028] tabular-nums">
                  {formatDose(oneMlHrDose)} {doseUnit}
                </dd>
              </div>
            )}
            {concBasePerMl > 0 && parsedRate > 0 && (
              <div className="py-2 flex flex-wrap justify-between gap-2">
                <dt className="font-semibold text-[#485B66]">Syringe duration &amp; 24h volume</dt>
                <dd className="font-mono font-medium text-[#132028] tabular-nums">
                  {formatDose(volumeNum / parsedRate)} hr · {formatRate(parsedRate * 24)} ml/24 hr
                </dd>
              </div>
            )}
            {loadingSummary && (
              <div className="py-2 space-y-0.5">
                <dt className="font-semibold text-[#485B66]">Loading dose</dt>
                <dd className="text-[#132028]">
                  <span>{loadingSummary.spec}</span>{' '}
                  <span className="font-mono font-semibold text-[#164C59] tabular-nums">
                    = {loadingSummary.total} ({loadingSummary.volumeMl} of this syringe)
                  </span>
                </dd>
              </div>
            )}
          </dl>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              disabled={!(parsedRate > 0) || !(concBasePerMl > 0) || !weightOk}
              onClick={handleAddToRunning}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1A5C6B] hover:bg-[#144A56] disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add to running infusions</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDoseStr('');
                setRateStr('');
                setJustAddedName(null);
              }}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#354752] bg-[#F2F6F7] hover:bg-[#E4ECEE] border border-[#D5E0E2] rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>

          {justAddedName && (
            <div className="flex items-center justify-between gap-2 text-xs text-[#0F5B58] bg-[#EDF7F6] border border-[#B4DCD7] rounded-lg px-3 py-2">
              <span>
                Added <strong>{justAddedName}</strong> to running pumps.
              </span>
              <button
                type="button"
                onClick={onJumpToRunning}
                className="font-semibold underline underline-offset-2 text-[#164C59] hover:text-[#114B59] cursor-pointer whitespace-nowrap"
              >
                View running →
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Bottom Row: Titration Table & Weight-Based Syringe Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Titration Table */}
        <section className="bg-white border border-[#D5E0E2] rounded-xl p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-bold tracking-tight text-[#132028] flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-[#1A5C6B]" aria-hidden="true" />
                <span>Titration Table</span>
              </h3>
              <p className="text-xs text-[#5A6E78] mt-0.5">
                {titrationRows.length > 0
                  ? `${drug.name}, ${formatDose(amountNum)} ${amountUnit} in ${formatDose(volumeNum)} ml${needsWeight(doseUnit) ? `, ${weightKg} kg` : ''} · tap a row to apply`
                  : weightOk
                    ? 'Select a drug with a reference range and valid dilution to generate steps.'
                    : 'Enter patient weight to see weight-based titration rates.'}
              </p>
            </div>
          </div>

          {titrationRows.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[#D5E0E2] text-left text-xs text-[#5A6E78]">
                    <th className="py-2 pr-3 font-semibold">Dose ({doseUnit})</th>
                    <th className="py-2 px-3 font-semibold">Band</th>
                    <th className="py-2 pl-3 font-semibold text-right">Pump (ml/hr)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF3F4]">
                  {titrationRows.map((row) => {
                    const isCurrent =
                      Number.isFinite(parsedDose) && Math.abs(row.dose - parsedDose) < 1e-9;
                    const textTone =
                      row.status?.code === 'hi'
                        ? 'text-[#B91C1C]'
                        : row.status?.code === 'hiu' || row.status?.code === 'lo'
                          ? 'text-[#92400E]'
                          : 'text-[#0F5B58]';
                    return (
                      <tr
                        key={row.dose}
                        onClick={() => handleSelectTitrationStep(row.dose)}
                        className={`cursor-pointer transition-colors ${
                          isCurrent ? 'bg-[#EDF5F6]' : 'hover:bg-[#F7FAFA]'
                        }`}
                      >
                        <td className={`py-2.5 pr-3 font-mono font-semibold tabular-nums ${textTone}`}>
                          {formatDose(row.dose)}
                        </td>
                        <td className={`py-2.5 px-3 text-xs font-medium ${textTone}`}>
                          {row.status?.label ?? '—'}
                        </td>
                        <td className="py-2.5 pl-3 font-mono font-bold text-[#132028] text-right tabular-nums">
                          {formatRate(row.rateMlHr)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Make a Weight-Based Syringe Builder */}
        <section className="bg-white border border-[#D5E0E2] rounded-xl p-4 sm:p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold tracking-tight text-[#132028] flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4 text-[#1A5C6B]" aria-hidden="true" />
              <span>Make a Weight-Based Syringe</span>
            </h3>
            <p className="text-xs text-[#5A6E78] mt-0.5">
              Choose what 1 ml/hr should deliver to compute the exact drug amount for your {formatDose(volumeNum || 50)} ml syringe.
            </p>
          </div>

          <div>
            <label htmlFor="icu-builder-target" className="block text-xs font-semibold text-[#354752] mb-1.5">
              1 ml/hr should equal
            </label>
            <div className="flex items-center gap-2.5">
              <input
                id="icu-builder-target"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={builderTargetStr}
                onChange={(e) => setBuilderTargetStr(e.target.value)}
                className="flex-1 min-h-[44px] px-3 py-2 font-mono text-base font-bold text-[#132028] bg-[#F8FAFB] border border-[#CBD8DC] rounded-lg focus:outline-none focus:border-[#1A5C6B] focus:bg-white tabular-nums"
              />
              <span className="font-mono text-xs sm:text-sm font-semibold text-[#1A5C6B] whitespace-nowrap">
                {doseUnit}
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-[#F4F8F9] border border-[#D5E0E2] p-4 space-y-3">
            <div className="font-mono text-base sm:text-lg font-bold text-[#132028] tabular-nums">
              {!weightOk
                ? 'Enter patient weight above first.'
                : Number.isFinite(builderNeedAmount) && builderNeedAmount > 0
                  ? `Add ${formatDose(builderNeedAmount)} ${amountUnit} to ${formatDose(volumeNum)} ml`
                  : 'Enter a target dose per 1 ml/hr.'}
            </div>
            <button
              type="button"
              disabled={!(builderNeedAmount > 0) || !weightOk}
              onClick={handleApplyBuiltSyringe}
              className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1A5C6B] hover:bg-[#144A56] disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
            >
              Use this concentration
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
