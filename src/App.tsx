import React, { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  HeartPulse,
  Home,
  Info,
  Printer,
  Syringe,
} from 'lucide-react';
import { AppViewId, CTVS_MODULES, ToolModuleId } from './modules/registry';
import { PatientProvider } from './context/PatientContext';
import { UpdateProvider } from './context/UpdateContext';
import { useViewportLayout } from './utils/useViewportLayout';
import { AboutDisclaimerView } from './components/AboutDisclaimerView';
import { CardiacZScoreModule } from './components/CardiacZScoreModule';
import { HomeHub } from './components/HomeHub';
import { IcuDrugModule, IcuSubTab } from './components/icu/IcuDrugModule';
import { UpdateBanner } from './components/UpdateBanner';

function CtvsCompanionShell() {
  const activeLayout = useViewportLayout();
  const isNativeApp = Capacitor.isNativePlatform();

  const [activeView, setActiveView] = useState<AppViewId>('home');
  const [icuInitialTab, setIcuInitialTab] = useState<IcuSubTab>('infusions');
  const [icuLaunchKey, setIcuLaunchKey] = useState<number>(0);

  const isMobileLayout = activeLayout === 'mobile';
  const isTabletLayout = activeLayout === 'tablet';

  const navigateTo = (view: AppViewId) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenModule = (moduleId: ToolModuleId, icuTab?: IcuSubTab) => {
    if (moduleId === 'icu-drugs' && icuTab) {
      setIcuInitialTab(icuTab);
      setIcuLaunchKey((k) => k + 1);
    }
    navigateTo(moduleId);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8F8] text-[#132028]">
      {/* Strict 3-Zone Top Bar Contract with Android safe-area support */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-[#D8E2E4] pt-safe no-print">
        <div
          className={`mx-auto flex items-center justify-between gap-6 px-4 sm:px-6 ${
            isMobileLayout ? 'h-[52px] max-w-[540px]' : 'h-[60px] max-w-[1320px]'
          }`}
        >
          {/* Zone 1: Brand mark & wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="inline-flex items-center gap-2.5 text-[16px] font-extrabold tracking-tight text-[#132028] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src="./icon.png"
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-lg object-cover shrink-0 bg-[#114b59]"
            />
            <span>CTVS Companion</span>
          </button>

          {/* Zone 2: Single-line modular navigation switcher (tablet & desktop) */}
          {!isMobileLayout && (
            <nav
              aria-label="Primary modules"
              className="hidden md:flex items-center gap-6 text-[13.5px] font-semibold"
            >
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeView === 'home'
                    ? 'text-[#1A5C6B]'
                    : 'text-[#485B66] hover:text-[#1A5C6B]'
                }`}
              >
                Home
              </button>

              {CTVS_MODULES.map((mod) => (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => navigateTo(mod.id)}
                  className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeView === mod.id
                      ? 'text-[#1A5C6B]'
                      : 'text-[#485B66] hover:text-[#1A5C6B]'
                  }`}
                >
                  {mod.shortLabel}
                </button>
              ))}

              <button
                type="button"
                onClick={() => navigateTo('about')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeView === 'about'
                    ? 'text-[#1A5C6B]'
                    : 'text-[#485B66] hover:text-[#1A5C6B]'
                }`}
              >
                About
              </button>
            </nav>
          )}

          {/* Zone 3: Single primary action (Web print report; omitted inside native Android shell) */}
          <div className="flex items-center shrink-0">
            {!isNativeApp && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1A5C6B] hover:bg-[#144A56] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Print Report</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main
        id="top"
        className={`flex-1 w-full mx-auto px-4 sm:px-6 ${
          isMobileLayout
            ? 'max-w-[540px] pt-4 pb-24'
            : isTabletLayout
              ? 'max-w-[1020px] pt-6 pb-16'
              : 'max-w-[1320px] pt-7 pb-16'
        }`}
      >
        <UpdateBanner />

        {activeView === 'home' && (
          <HomeHub
            onOpenModule={handleOpenModule}
            onOpenAbout={() => navigateTo('about')}
            isMobileLayout={isMobileLayout}
          />
        )}

        {activeView === 'zscore' && <CardiacZScoreModule activeLayout={activeLayout} />}

        {activeView === 'icu-drugs' && (
          <IcuDrugModule
            key={icuLaunchKey}
            initialTab={icuInitialTab}
            isMobileLayout={isMobileLayout}
          />
        )}

        {activeView === 'about' && <AboutDisclaimerView isMobileLayout={isMobileLayout} />}

        {/* Compact Persistent Clinical Disclaimer Footer */}
        <footer className="mt-10 pt-4 border-t border-[#DCE6E8] text-xs text-[#5A6E78] flex flex-col sm:flex-row sm:items-center justify-between gap-2 leading-relaxed">
          <p>
            <strong className="text-[#354752]">Clinical support only:</strong> Verify every dose, concentration &amp; z-score independently · Developed by Dr. Alok Anshu, Dept. of CTVS, PGIMER, Chandigarh.
          </p>
          {activeView !== 'about' && (
            <button
              type="button"
              onClick={() => navigateTo('about')}
              className="text-[#1A5C6B] hover:text-[#114B59] font-semibold underline underline-offset-2 whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer no-print"
            >
              Read full notice
            </button>
          )}
        </footer>
      </main>

      {/* Mobile Fixed Thumb-Zone Bottom Navigation Bar with Android safe-area support */}
      {isMobileLayout && (
        <nav
          aria-label="Mobile modules"
          className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#D5E0E2] pb-safe no-print"
        >
          <div className="max-w-[540px] mx-auto grid grid-cols-4 h-[56px]">
            {(
              [
                { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
                { id: 'zscore', label: 'Z-Scores', icon: <HeartPulse className="w-5 h-5" /> },
                { id: 'icu-drugs', label: 'ICU Drugs', icon: <Syringe className="w-5 h-5" /> },
                { id: 'about', label: 'About', icon: <Info className="w-5 h-5" /> },
              ] as const
            ).map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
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
    </div>
  );
}

export default function App() {
  return (
    <PatientProvider>
      <UpdateProvider>
        <CtvsCompanionShell />
      </UpdateProvider>
    </PatientProvider>
  );
}
