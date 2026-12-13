import React, { useMemo, useState } from 'react';
import {
  Activity,
  Calculator,
  ChevronRight,
  LineChart,
  Monitor,
  Printer,
  SlidersHorizontal,
  Smartphone,
  Table2,
  Tablet,
} from 'lucide-react';
import {
  ALL_STRUCTURES,
  calcDuBoisBSA,
} from './data/daubeney';
import {
  useBrowserAgentLayout,
  type LayoutPreference,
} from './utils/browserAgent';
import { CoefficientReference } from './components/CoefficientReference';
import { ExplanationDrawer } from './components/ExplanationDrawer';
import { ExternalRefLink, InfoLink } from './components/InfoLink';
import { NomogramChart } from './components/NomogramChart';
import { PatientInputs } from './components/PatientInputs';
import { ReverseLookup } from './components/ReverseLookup';
import { ZScoreMatrix } from './components/ZScoreMatrix';

type MobileTab = 'inputs' | 'matrix' | 'curve' | 'lookup';
type TabletTab = 'matrix' | 'curve' | 'reference';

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

export default function App() {
  const { agentInfo, preference, setPreference, activeLayout } = useBrowserAgentLayout();

  // Clinical calculator state (matching source defaults: 12.5 kg, 88 cm)
  const [weight, setWeight] = useState('12.5');
  const [height, setHeight] = useState('88');
  const [useManualBsa, setUseManualBsa] = useState(false);
  const [manualBsa, setManualBsa] = useState('');

  // Selected structure (synced between matrix, nomogram curve, and reverse lookup)
  const [selectedStructureId, setSelectedStructureId] = useState('ao');
  const [measuredMm, setMeasuredMm] = useState('');

  // Adaptive sub-navigation states for mobile & tablet layouts
  const [mobileTab, setMobileTab] = useState<MobileTab>('inputs');
  const [tabletTab, setTabletTab] = useState<TabletTab>('matrix');

  // Explanatory reference drawer topic
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);

  // Collapsible browser-agent & layout controls (hidden by default)
  const [showLayoutOptions, setShowLayoutOptions] = useState(false);

  const bsa = useMemo(() => {
    if (useManualBsa) {
      const parsed = parseFloat(manualBsa);
      return parsed > 0 ? parsed : NaN;
    }
    return calcDuBoisBSA(parseFloat(weight), parseFloat(height));
  }, [useManualBsa, manualBsa, weight, height]);

  const selectedStructure = useMemo(
    () => ALL_STRUCTURES.find((s) => s.id === selectedStructureId) || ALL_STRUCTURES[0],
    [selectedStructureId]
  );

  const parsedMeasuredMm = parseFloat(measuredMm);

  const handleToggleManualBsa = (checked: boolean) => {
    setUseManualBsa(checked);
    if (checked && !manualBsa) {
      const currentDuBois = calcDuBoisBSA(parseFloat(weight), parseFloat(height));
      if (currentDuBois > 0) {
        setManualBsa(currentDuBois.toFixed(2));
      }
    }
  };

  const handleApplyPreset = (weightKg: number, heightCm: number) => {
    setUseManualBsa(false);
    setWeight(String(weightKg));
    setHeight(String(heightCm));
  };

  const handleSelectStructure = (id: string, switchToChart = false) => {
    setSelectedStructureId(id);
    if (switchToChart) {
      if (activeLayout === 'mobile') setMobileTab('curve');
      if (activeLayout === 'tablet') setTabletTab('curve');
    }
  };

  const handleNavJump = (section: 'nomogram' | 'lookup' | 'method' | 'coefficients') => {
    if (activeLayout === 'mobile') {
      if (section === 'nomogram') setMobileTab('matrix');
      else if (section === 'lookup') setMobileTab('lookup');
      else setMobileTab('lookup');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (activeLayout === 'tablet') {
      if (section === 'nomogram') setTabletTab('matrix');
      if (section === 'method' || section === 'coefficients') setTabletTab('reference');
    }
    const targetId =
      section === 'nomogram'
        ? 'nomogram-table'
        : section === 'lookup'
          ? 'z-lookup'
          : section === 'method'
            ? 'method-section'
            : 'coefficients-section';
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const layoutOptions: Array<{
    value: LayoutPreference;
    label: string;
    icon: React.ReactNode;
  }> = [
    { value: 'auto', label: 'Auto', icon: <Activity className="w-3.5 h-3.5" /> },
    { value: 'desktop', label: 'Desktop', icon: <Monitor className="w-3.5 h-3.5" /> },
    { value: 'tablet', label: 'Tablet', icon: <Tablet className="w-3.5 h-3.5" /> },
    { value: 'mobile', label: 'Mobile', icon: <Smartphone className="w-3.5 h-3.5" /> },
  ];

  const isMobileLayout = activeLayout === 'mobile';
  const isTabletLayout = activeLayout === 'tablet';
  const isDesktopLayout = activeLayout === 'desktop';

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8F8] text-[#132028]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-[#D8E2E4] no-print">
        <div
          className={`mx-auto flex items-center justify-between gap-8 px-4 sm:px-6 ${
            isMobileLayout ? 'h-[52px] max-w-[540px]' : 'h-[60px] max-w-[1320px]'
          }`}
        >
          {/* Zone 1: Single wordmark */}
          <a
            href="#top"
            className="text-[16px] font-extrabold tracking-tight text-[#132028] whitespace-nowrap shrink-0"
          >
            Daubeney Z-Score
          </a>

          {/* Zone 2: 4 single-line navigation links */}
          {!isMobileLayout && (
            <nav
              aria-label="Primary sections"
              className="hidden md:flex items-center gap-6 text-[13.5px] font-medium text-[#485B66]"
            >
              <button
                type="button"
                onClick={() => handleNavJump('nomogram')}
                className="hover:text-[#1A5C6B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Nomogram
              </button>
              <button
                type="button"
                onClick={() => handleNavJump('lookup')}
                className="hover:text-[#1A5C6B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Z-Lookup
              </button>
              <button
                type="button"
                onClick={() => handleNavJump('method')}
                className="hover:text-[#1A5C6B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Method
              </button>
              <button
                type="button"
                onClick={() => handleNavJump('coefficients')}
                className="hover:text-[#1A5C6B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Coefficients
              </button>
            </nav>
          )}

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1A5C6B] hover:bg-[#144A56] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print Report</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container adapting container geometry to activeLayout */}
      <main
        id="top"
        className={`flex-1 w-full mx-auto px-4 sm:px-6 ${
          isMobileLayout
            ? 'max-w-[540px] pt-4 pb-24'
            : isTabletLayout
              ? 'max-w-[1020px] pt-6 pb-16'
              : 'max-w-[1320px] pt-7 pb-20'
        }`}
      >
        {/* Clinical Title & Explanatory Context */}
        <div className={isMobileLayout ? 'mb-4' : 'mb-6'}>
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

        {/* Collapsible Browser-Agent & Layout Options (hidden by default) */}
        <div className="mb-5 pb-3 border-b border-[#DCE6E8] no-print">
          <button
            type="button"
            onClick={() => setShowLayoutOptions((prev) => !prev)}
            aria-expanded={showLayoutOptions}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#485B66] hover:text-[#1A5C6B] transition-colors py-1 min-h-[32px] cursor-pointer"
          >
            <ChevronRight
              className={`w-3.5 h-3.5 text-[#1A5C6B] transition-transform duration-150 ${
                showLayoutOptions ? 'rotate-90' : ''
              }`}
              aria-hidden="true"
            />
            <span>{showLayoutOptions ? 'Hide layout & browser options' : 'Layout & browser options'}</span>
          </button>

          {showLayoutOptions && (
            <div className="mt-2.5 p-3.5 bg-white border border-[#D5E0E2] rounded-xl flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#485B66] flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>
                  Browser agent:{' '}
                  <strong className="font-semibold text-[#132028]">
                    {agentInfo.browserName} on {agentInfo.osName}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Auto-matched:{' '}
                  <span className="capitalize font-medium text-[#132028]">
                    {agentInfo.detectedProfile}
                  </span>
                </span>
                <span aria-hidden="true">·</span>
                <InfoLink
                  topicId="browser-agent"
                  label="How layout adapts"
                  onOpenTopic={setActiveTopicId}
                  className="text-xs font-medium"
                />
              </div>

              <div
                role="group"
                aria-label="Layout profile"
                className="inline-flex items-center gap-0.5 p-1 bg-[#E8EFF0] rounded-lg"
              >
                {layoutOptions.map((opt) => {
                  const active = preference === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setPreference(opt.value)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white text-[#132028] shadow-xs'
                          : 'text-[#485B66] hover:text-[#132028]'
                      }`}
                    >
                      {opt.icon}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* ============================================================
            LAYOUT 1: DESKTOP SPLIT-CONSOLE WORKSTATION
           ============================================================ */}
        {isDesktopLayout && (
          <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-6 items-start">
            {/* Left Sticky Control Column */}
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
                onToggleManualBsa={handleToggleManualBsa}
                onApplyPreset={handleApplyPreset}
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

            {/* Right Clinical Data & Visualization Stage */}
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

        {/* ============================================================
            LAYOUT 2: TABLET TOUCH-BALANCED WORKSPACE
           ============================================================ */}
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
                onToggleManualBsa={handleToggleManualBsa}
                onApplyPreset={handleApplyPreset}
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

            {/* Tablet Touch Tab Bar */}
            <div
              role="tablist"
              aria-label="Tablet workspace views"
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

        {/* ============================================================
            LAYOUT 3: MOBILE BEDSIDE TOUCH WORKFLOW
           ============================================================ */}
        {isMobileLayout && (
          <div className="space-y-4">
            {/* Compact inline BSA summary strip when not on Inputs tab */}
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
                  onToggleManualBsa={handleToggleManualBsa}
                  onApplyPreset={handleApplyPreset}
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

        {/* Quiet Clinical Footer with Figure Map & Primary Reference Links */}
        <footer className="mt-10 pt-5 border-t border-[#DCE6E8] text-xs text-[#5A6E78] space-y-2.5 leading-relaxed">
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

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] pt-1 no-print">
            <ExternalRefLink href="https://pubmed.ncbi.nlm.nih.gov/10476831/">
              Daubeney et al. 1999 (PMID 10476831)
            </ExternalRefLink>
            <span aria-hidden="true">·</span>
            <ExternalRefLink href="https://pubmed.ncbi.nlm.nih.gov/20451803/">
              ASE Pediatric Quantification (PMID 20451803)
            </ExternalRefLink>
            <span aria-hidden="true">·</span>
            <ExternalRefLink href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3487208/">
              Chubb &amp; Simpson 2012 (PMC3487208)
            </ExternalRefLink>
            <span aria-hidden="true">·</span>
            <ExternalRefLink href="https://developer.mozilla.org/en-US/docs/Web/API/Navigator/userAgent">
              MDN User-Agent API
            </ExternalRefLink>
          </div>
        </footer>
      </main>

      {/* Mobile Fixed Thumb-Zone Bottom Navigation Bar (56px height -> header+nav <= 15% mobile viewport) */}
      {isMobileLayout && (
        <nav
          aria-label="Mobile sections"
          className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#D5E0E2] no-print"
        >
          <div className="max-w-[540px] mx-auto grid grid-cols-4 h-[56px]">
            {(
              [
                { id: 'inputs', label: 'Inputs', icon: <SlidersHorizontal className="w-5 h-5" /> },
                { id: 'matrix', label: 'Z-Bands', icon: <Table2 className="w-5 h-5" /> },
                { id: 'curve', label: 'Nomogram', icon: <LineChart className="w-5 h-5" /> },
                { id: 'lookup', label: 'Lookup', icon: <Calculator className="w-5 h-5" /> },
              ] as const
            ).map((item) => {
              const active = mobileTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMobileTab(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors cursor-pointer ${
                    active ? 'text-[#1A5C6B] font-semibold' : 'text-[#5A6E78]'
                  }`}
                >
                  {item.icon}
                  <span className="text-[10.5px] leading-none">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Adaptive Clinical & Statistical Explanation Drawer / Bottom Sheet */}
      <ExplanationDrawer
        topicId={activeTopicId}
        onClose={() => setActiveTopicId(null)}
        onSelectTopic={setActiveTopicId}
        activeLayout={activeLayout}
        agentInfo={agentInfo}
      />
    </div>
  );
}
