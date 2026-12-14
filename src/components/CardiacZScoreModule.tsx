import React, { useMemo, useState } from 'react';
import { ALL_STRUCTURES } from '../data/daubeney';
import { LayoutProfile } from '../utils/useViewportLayout';
import { usePatient } from '../context/PatientContext';
import { CoefficientReference } from './CoefficientReference';
import { ExplanationDrawer } from './ExplanationDrawer';
import { ExternalRefLink, InfoLink } from './InfoLink';
import { NomogramChart } from './NomogramChart';
import { PatientInputs } from './PatientInputs';
import { ReverseLookup } from './ReverseLookup';
import { ZScoreMatrix } from './ZScoreMatrix';

type MobileSubTab = 'inputs' | 'matrix' | 'curve' | 'lookup';
type TabletSubTab = 'matrix' | 'curve' | 'reference';

const FIGURE_MAP = [
  { id: 'tv', label: 'tricuspid valve (A)' },
  { id: 'pt', label: 'pulmonary trunk (C)' },
  { id: 'rpa', label: 'right PA (D)' },
  { id: 'lpa', label: 'left PA (E)' },
  { id: 'mvap', label: 'mitral valve AP (F)' },
  { id: 'mvl', label: 'mitral valve lateral (G)' },
  { id: 'ao', label: 'aortic root (H)' },
  { id: 'sov', label: 'sinuses of Valsalva (I)' },
  { id: 'stj', label: 'sinutubular junction (J)' },
];

interface CardiacZScoreModuleProps {
  activeLayout: LayoutProfile;
}

export const CardiacZScoreModule: React.FC<CardiacZScoreModuleProps> = ({ activeLayout }) => {
  const {
    weight,
    height,
    useManualBsa,
    manualBsa,
    bsa,
    setWeight,
    setHeight,
    setManualBsa,
    toggleManualBsa,
    applyPreset,
  } = usePatient();

  // Selected structure (synced between matrix, nomogram curve, and reverse lookup)
  const [selectedStructureId, setSelectedStructureId] = useState('ao');
  const [measuredMm, setMeasuredMm] = useState('');

  // Mobile opens on Inputs with weight editing enabled on load
  const [mobileTab, setMobileTab] = useState<MobileSubTab>('inputs');
  const [tabletTab, setTabletTab] = useState<TabletSubTab>('matrix');

  // Explanatory reference drawer topic
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);

  const selectedStructure = useMemo(
    () => ALL_STRUCTURES.find((s) => s.id === selectedStructureId) || ALL_STRUCTURES[0],
    [selectedStructureId]
  );

  const parsedMeasuredMm = parseFloat(measuredMm);

  const handleSelectStructure = (id: string, switchToChart = false) => {
    setSelectedStructureId(id);
    if (switchToChart) {
      if (activeLayout === 'mobile') setMobileTab('curve');
      if (activeLayout === 'tablet') setTabletTab('curve');
    }
  };

  const isMobileLayout = activeLayout === 'mobile';
  const isTabletLayout = activeLayout === 'tablet';
  const isDesktopLayout = activeLayout === 'desktop';

  return (
    <div>
      {/* Clinical Title & Explanatory Context */}
      <div className={isMobileLayout ? 'mb-5' : 'mb-7'}>
        <div className="text-xs font-medium text-[#1A5C6B] flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <InfoLink
            topicId="daubeney"
            label="Daubeney et al. (1999)"
            onOpenTopic={setActiveTopicId}
            className="font-semibold"
          />
          <span aria-hidden="true">·</span>
          <InfoLink
            topicId="log-normal"
            label="Log-normal BSA model"
            onOpenTopic={setActiveTopicId}
          />
          <span aria-hidden="true">·</span>
          <InfoLink
            topicId="coefficients"
            label="Table 1D-2"
            onOpenTopic={setActiveTopicId}
          />
        </div>

        <h1
          className={`font-extrabold tracking-tight text-[#132028] mt-1 ${
            isMobileLayout ? 'text-[22px] leading-tight' : 'text-[28px] sm:text-[32px] leading-tight'
          }`}
        >
          Cardiac structure <span className="text-[#1A5C6B]">z-score</span> calculator
        </h1>

        <p className="text-[13.5px] sm:text-[14px] text-[#485B66] max-w-[76ch] mt-1.5 leading-relaxed">
          Weight and height determine{' '}
          <InfoLink topicId="dubois" label="Du Bois BSA" onOpenTopic={setActiveTopicId} />;
          expected diameters from{' '}
          <InfoLink topicId="zscore" label="z = −3 to +3" onOpenTopic={setActiveTopicId} /> are
          computed directly from the published{' '}
          <InfoLink
            topicId="daubeney"
            label="Daubeney regression coefficients"
            onOpenTopic={setActiveTopicId}
          />
          . Enter an observed measurement to calculate its exact z-score and percentile.
        </p>
      </div>

      {/* DESKTOP SPLIT-CONSOLE WORKSTATION (>= 1024px) */}
      {isDesktopLayout && (
        <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-6 items-start">
          <aside className="space-y-5 lg:sticky lg:top-[76px]">
            <PatientInputs
              weight={weight}
              height={height}
              manualBsa={manualBsa}
              useManualBsa={useManualBsa}
              bsa={bsa}
              onWeightChange={setWeight}
              onHeightChange={setHeight}
              onManualBsaChange={setManualBsa}
              onToggleManualBsa={toggleManualBsa}
              onApplyPreset={applyPreset}
              onOpenTopic={setActiveTopicId}
              activeLayout="desktop"
              autoFocusOnLoad
            />

            <ReverseLookup
              selectedStructureId={selectedStructureId}
              measuredMm={measuredMm}
              bsa={bsa}
              onSelectStructure={(id) => handleSelectStructure(id, false)}
              onMeasuredMmChange={setMeasuredMm}
              onOpenTopic={setActiveTopicId}
              activeLayout="desktop"
            />
          </aside>

          <div className="min-w-0 space-y-6">
            <ZScoreMatrix
              bsa={bsa}
              selectedStructureId={selectedStructureId}
              onSelectStructure={handleSelectStructure}
              onOpenTopic={setActiveTopicId}
              activeLayout="desktop"
            />

            <NomogramChart
              structure={selectedStructure}
              onSelectStructure={(id) => handleSelectStructure(id, false)}
              bsa={bsa}
              measuredMm={parsedMeasuredMm}
              isReverseMatching={!Number.isNaN(parsedMeasuredMm) && parsedMeasuredMm > 0}
              onOpenTopic={setActiveTopicId}
            />

            <CoefficientReference onOpenTopic={setActiveTopicId} />
          </div>
        </div>
      )}

      {/* TABLET TOUCH-BALANCED WORKSPACE (768px - 1023px) */}
      {isTabletLayout && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            <PatientInputs
              weight={weight}
              height={height}
              manualBsa={manualBsa}
              useManualBsa={useManualBsa}
              bsa={bsa}
              onWeightChange={setWeight}
              onHeightChange={setHeight}
              onManualBsaChange={setManualBsa}
              onToggleManualBsa={toggleManualBsa}
              onApplyPreset={applyPreset}
              onOpenTopic={setActiveTopicId}
              activeLayout="tablet"
              autoFocusOnLoad
            />
            <ReverseLookup
              selectedStructureId={selectedStructureId}
              measuredMm={measuredMm}
              bsa={bsa}
              onSelectStructure={(id) => handleSelectStructure(id, false)}
              onMeasuredMmChange={setMeasuredMm}
              onOpenTopic={setActiveTopicId}
              activeLayout="tablet"
            />
          </div>

          <div
            role="tablist"
            aria-label="Z-Score workspace views"
            className="grid grid-cols-3 gap-1 p-1 bg-[#E8EFF0] rounded-xl no-print"
          >
            {(
              [
                { id: 'matrix', label: 'Diameter Matrix' },
                { id: 'curve', label: 'Nomogram Curve' },
                { id: 'reference', label: 'Method & Table 1D-2' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={tabletTab === tab.id}
                onClick={() => setTabletTab(tab.id)}
                className={`min-h-[44px] px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  tabletTab === tab.id
                    ? 'bg-white text-[#132028] shadow-xs'
                    : 'text-[#485B66] hover:text-[#132028]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {tabletTab === 'matrix' && (
            <ZScoreMatrix
              bsa={bsa}
              selectedStructureId={selectedStructureId}
              onSelectStructure={handleSelectStructure}
              onOpenTopic={setActiveTopicId}
              activeLayout="tablet"
            />
          )}

          {tabletTab === 'curve' && (
            <NomogramChart
              structure={selectedStructure}
              onSelectStructure={(id) => handleSelectStructure(id, false)}
              bsa={bsa}
              measuredMm={parsedMeasuredMm}
              isReverseMatching={!Number.isNaN(parsedMeasuredMm) && parsedMeasuredMm > 0}
              onOpenTopic={setActiveTopicId}
            />
          )}

          {tabletTab === 'reference' && (
            <CoefficientReference onOpenTopic={setActiveTopicId} defaultOpen />
          )}
        </div>
      )}

      {/* MOBILE WORKFLOW (< 768px) */}
      {isMobileLayout && (
        <div className="space-y-4">
          {/* Segmented sub-tabs inside Z-Score module */}
          <div
            role="tablist"
            aria-label="Cardiac Z-Score sections"
            className="grid grid-cols-4 gap-1 p-1 bg-[#E8EFF0] rounded-xl no-print"
          >
            {(
              [
                { id: 'inputs', label: 'Inputs' },
                { id: 'matrix', label: 'Z-Bands' },
                { id: 'curve', label: 'Curve' },
                { id: 'lookup', label: 'Lookup' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={mobileTab === tab.id}
                onClick={() => setMobileTab(tab.id)}
                className={`min-h-[44px] px-2 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  mobileTab === tab.id
                    ? 'bg-white text-[#132028] shadow-xs'
                    : 'text-[#485B66] hover:text-[#132028]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {mobileTab !== 'inputs' && (
            <div className="bg-white border border-[#D5E0E2] rounded-xl px-4 py-3 flex items-center justify-between gap-3">
              <div className="text-xs">
                <div className="text-[#5A6E78]">
                  {useManualBsa ? 'Manual BSA' : `${weight || '—'} kg · ${height || '—'} cm`}
                </div>
                <div className="font-mono font-semibold text-[15px] text-[#164C59] tabular-nums">
                  BSA {bsa > 0 ? `${bsa.toFixed(2)} m²` : '—'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileTab('inputs')}
                className="px-3 py-2 min-h-[40px] rounded-lg bg-[#EDF5F6] text-[#164C59] text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Edit size
              </button>
            </div>
          )}

          {mobileTab === 'inputs' && (
            <div className="space-y-3.5">
              <PatientInputs
                weight={weight}
                height={height}
                manualBsa={manualBsa}
                useManualBsa={useManualBsa}
                bsa={bsa}
                onWeightChange={setWeight}
                onHeightChange={setHeight}
                onManualBsaChange={setManualBsa}
                onToggleManualBsa={toggleManualBsa}
                onApplyPreset={applyPreset}
                onOpenTopic={setActiveTopicId}
                activeLayout="mobile"
                autoFocusOnLoad
              />
              <button
                type="button"
                onClick={() => {
                  setMobileTab('matrix');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#1A5C6B] hover:bg-[#144A56] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                View expected Z-Bands
              </button>
            </div>
          )}

          {mobileTab === 'matrix' && (
            <ZScoreMatrix
              bsa={bsa}
              selectedStructureId={selectedStructureId}
              onSelectStructure={handleSelectStructure}
              onOpenTopic={setActiveTopicId}
              activeLayout="mobile"
            />
          )}

          {mobileTab === 'curve' && (
            <NomogramChart
              structure={selectedStructure}
              onSelectStructure={(id) => handleSelectStructure(id, false)}
              bsa={bsa}
              measuredMm={parsedMeasuredMm}
              isReverseMatching={!Number.isNaN(parsedMeasuredMm) && parsedMeasuredMm > 0}
              onOpenTopic={setActiveTopicId}
              compact
            />
          )}

          {mobileTab === 'lookup' && (
            <div className="space-y-5">
              <ReverseLookup
                selectedStructureId={selectedStructureId}
                measuredMm={measuredMm}
                bsa={bsa}
                onSelectStructure={(id) => handleSelectStructure(id, false)}
                onMeasuredMmChange={setMeasuredMm}
                onOpenTopic={setActiveTopicId}
                activeLayout="mobile"
              />
              <CoefficientReference onOpenTopic={setActiveTopicId} />
            </div>
          )}
        </div>
      )}

      {/* Daubeney Figure Map & Formula Note */}
      <section className="mt-8 pt-5 border-t border-[#DCE6E8] text-xs text-[#5A6E78] space-y-2 leading-relaxed">
        <p className="no-print">
          <strong className="text-[#354752]">Du Bois BSA:</strong>{' '}
          <code className="font-mono bg-[#E8EFF0] px-1.5 py-0.5 rounded text-[11px] text-[#132028]">
            0.007184 × weight^0.425 × height^0.725
          </code>{' '}
          (kg, cm) ·{' '}
          <ExternalRefLink href="https://en.wikipedia.org/wiki/Body_surface_area#Du_Bois_formula">
            Formula background
          </ExternalRefLink>
        </p>

        <p>
          <strong className="text-[#354752]">Figure map:</strong>{' '}
          {FIGURE_MAP.map((entry, idx) => (
            <React.Fragment key={entry.id}>
              <InfoLink
                topicId={entry.id}
                label={entry.label}
                onOpenTopic={setActiveTopicId}
                className="text-xs text-[#485B66] hover:text-[#1A5C6B]"
              />
              {idx < FIGURE_MAP.length - 1 ? ', ' : '.'}
            </React.Fragment>
          ))}
        </p>
      </section>

      {/* Adaptive Clinical & Statistical Explanation Drawer / Bottom Sheet */}
      <ExplanationDrawer
        topicId={activeTopicId}
        onClose={() => setActiveTopicId(null)}
        onSelectTopic={setActiveTopicId}
        activeLayout={activeLayout}
      />
    </div>
  );
};
