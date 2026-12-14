import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Download,
  HeartPulse,
  RefreshCw,
  ShieldCheck,
  Syringe,
  UserCheck,
} from 'lucide-react';
import { useAppUpdate } from '../context/UpdateContext';
import { ExternalRefLink } from './InfoLink';

interface AboutDisclaimerViewProps {
  isMobileLayout: boolean;
}

export const AboutDisclaimerView: React.FC<AboutDisclaimerViewProps> = ({ isMobileLayout }) => {
  const {
    isNativeAndroid,
    configuredRepo,
    installedVersion,
    installedVersionCode,
    latestRelease,
    updateAvailable,
    status,
    downloadPercent,
    errorMessage,
    autoDownloadEnabled,
    setAutoDownloadEnabled,
    checkNow,
    startDownloadAndInstall,
    retryInstallDownloaded,
  } = useAppUpdate();

  return (
    <div className="max-w-[880px] mx-auto space-y-6">
      {/* Page Title */}
      <div>
        <div className="text-xs font-semibold text-[#1A5C6B]">About &amp; Clinical Notice</div>
        <h1
          className={`font-extrabold tracking-tight text-[#132028] mt-1 ${
            isMobileLayout ? 'text-[22px] leading-tight' : 'text-[28px] sm:text-[32px] leading-tight'
          }`}
        >
          CTVS <span className="text-[#1A5C6B]">Companion</span>
        </h1>
        <p className="text-[14px] sm:text-[15px] font-semibold text-[#354752] mt-1">
          Cardiac z-scores and ICU drug dosing in one place
        </p>
        <p className="text-[14px] text-[#485B66] mt-2 leading-relaxed">
          CTVS Companion is a bedside reference for cardiothoracic and vascular surgery teams. It brings together two everyday tasks: interpreting paediatric echocardiographic measurements, and calculating drug doses in the cardiac ICU. Every calculation is done on the device, with no internet connection or patient identifiers needed.
        </p>
      </div>

      {/* Verbatim Clinical Disclaimer Card */}
      <section
        aria-label="Important clinical notice"
        className="bg-[#FFFBEB] border border-[#F5D08A] rounded-xl p-5 space-y-3"
      >
        <div className="flex items-center gap-2 text-[#92400E]">
          <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
          <h2 className="text-base font-extrabold tracking-tight">Important</h2>
        </div>

        <p className="text-[14px] text-[#451A03] leading-relaxed">
          CTVS Companion supports clinical decisions; it does not replace them. Reference ranges and default dilutions reflect commonly used values and may differ from your institution&apos;s protocols. Check every dose, concentration and z-score independently before acting on it, and adjust for renal function, age and clinical context.
        </p>

        <p className="text-xs text-[#78350F] leading-relaxed pt-2 border-t border-[#F5D08A]/70">
          Antibiotic doses assume normal renal function and children or adults beyond the neonatal period; adjust for renal or hepatic impairment, neonatal age, and therapeutic drug levels (vancomycin, aminoglycosides). In the ICU drug calculator, amber flags values outside the usual range and crimson flags values above the usual maximum.
        </p>
      </section>

      {/* Capabilities Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="bg-white border border-[#D5E0E2] rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-[#132028]">
            <HeartPulse className="w-4 h-4 text-[#1A5C6B]" aria-hidden="true" />
            <h2 className="text-sm font-bold tracking-tight">Cardiac z-scores</h2>
          </div>
          <ul className="space-y-2 text-[13.5px] text-[#485B66] leading-relaxed">
            <li className="flex items-start gap-2">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#1A5C6B] mt-2 shrink-0" />
              <span>
                BSA-indexed z-scores for ten cardiac structures, from the Daubeney (Wessex) log-normal equations (<em>Cardiol Young</em> 1999). The structures are the tricuspid and mitral valves, the pulmonary trunk and branches, the aortic root, the sinuses of Valsalva and the sinotubular junction.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#1A5C6B] mt-2 shrink-0" />
              <span>Measurement → z-score, plus normal ranges in mm at each z-band.</span>
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#1A5C6B] mt-2 shrink-0" />
              <span>A flag when the BSA falls outside the reference population (0.1–2.0 m²).</span>
            </li>
          </ul>
        </section>

        <section className="bg-white border border-[#D5E0E2] rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-[#132028]">
            <Syringe className="w-4 h-4 text-[#1A5C6B]" aria-hidden="true" />
            <h2 className="text-sm font-bold tracking-tight">ICU drug calculator</h2>
          </div>
          <ul className="space-y-2 text-[13.5px] text-[#485B66] leading-relaxed">
            <li className="flex items-start gap-2">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#1A5C6B] mt-2 shrink-0" />
              <span>
                <strong>Infusions:</strong> convert between dose and ml/hr in both directions, for inotropes, vasopressors, vasodilators, antiarrhythmics, sedatives, anticoagulants and prostaglandin.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#1A5C6B] mt-2 shrink-0" />
              <span>
                <strong>Running infusions:</strong> read back each dose from the pump&apos;s ml/hr, with the total infusion volume per hour and per day.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#1A5C6B] mt-2 shrink-0" />
              <span>
                <strong>Weight-based boluses:</strong> resuscitation, antiarrhythmic, CPB and antibiotic doses, with the volume to draw up and the maximum dose applied automatically.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#1A5C6B] mt-2 shrink-0" />
              <span>
                <strong>Adult standard doses:</strong> a searchable list of fixed adult regimens for antiarrhythmics, antibiotics, antifungals and supportive drugs.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#1A5C6B] mt-2 shrink-0" />
              <span>Usual ranges are shown, and doses outside them are flagged.</span>
            </li>
          </ul>
        </section>
      </div>

      {/* Privacy & Attribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="bg-white border border-[#D5E0E2] rounded-xl p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-[#132028]">
            <ShieldCheck className="w-4 h-4 text-[#1A5C6B]" aria-hidden="true" />
            <h2 className="text-sm font-bold tracking-tight">Offline &amp; Privacy</h2>
          </div>
          <p className="text-[13.5px] text-[#485B66] leading-relaxed">
            All formulas, drug tables, and z-score regressions execute locally on your device. No data is transmitted to any server, and no patient names, MRNs, or identifiers are collected. Working weight, height, and your running infusions list are stored only in this device&apos;s local storage for convenience.
          </p>
        </section>

        <section className="bg-white border border-[#D5E0E2] rounded-xl p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-[#132028]">
            <UserCheck className="w-4 h-4 text-[#1A5C6B]" aria-hidden="true" />
            <h2 className="text-sm font-bold tracking-tight">Authorship &amp; Department</h2>
          </div>
          <p className="text-[14px] font-bold text-[#164C59]">
            Developed by Dr. Alok Anshu, Department of CTVS, PGIMER, Chandigarh
          </p>
          <p className="text-xs text-[#5A6E78] leading-relaxed">
            Built with a modular registry architecture so additional cardiothoracic &amp; vascular surgery bedside calculators can be added cleanly in future releases.
          </p>
        </section>
      </div>

      {/* App Version & Android APK Updates */}
      <section className="bg-white border border-[#D5E0E2] rounded-xl p-5 space-y-4 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[#132028]">
              <Download className="w-4 h-4 text-[#1A5C6B]" aria-hidden="true" />
              <h2 className="text-sm font-bold tracking-tight">App Updates</h2>
            </div>
            <p className="text-xs text-[#5A6E78] mt-0.5 font-mono tabular-nums">
              Installed version: v{installedVersion} (Build {installedVersionCode})
            </p>
          </div>

          <button
            type="button"
            disabled={status === 'checking' || status === 'downloading'}
            onClick={() => void checkNow({ silent: false })}
            className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 text-xs font-semibold text-[#164C59] bg-[#EDF5F6] hover:bg-[#DFECEE] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${status === 'checking' ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{status === 'checking' ? 'Checking…' : 'Check for updates'}</span>
          </button>
        </div>

        {/* Auto-download preference (applies when running inside Android APK) */}
        {isNativeAndroid && (
          <label className="flex items-start gap-3 pt-2 border-t border-[#EEF3F4] cursor-pointer">
            <input
              type="checkbox"
              checked={autoDownloadEnabled}
              onChange={(e) => setAutoDownloadEnabled(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#1A5C6B] rounded cursor-pointer"
            />
            <span className="text-xs text-[#354752] leading-relaxed">
              <strong className="text-[#132028]">Auto-download updates when online:</strong>{' '}
              Automatically download new CTVS Companion APK releases and open Android&apos;s installer prompt when an update is published.
            </span>
          </label>
        )}

        {/* Update Status Readout */}
        {status === 'downloading' && (
          <div className="rounded-lg bg-[#EDF5F6] border border-[#C6DCE0] p-3.5 space-y-2">
            <div className="text-xs font-semibold text-[#164C59] font-mono tabular-nums">
              Downloading v{latestRelease?.versionName}… {downloadPercent > 0 ? `${downloadPercent}%` : ''}
            </div>
            <progress
              value={Math.max(8, downloadPercent)}
              max={100}
              aria-label="APK download progress"
              className="w-full h-2 accent-[#1A5C6B]"
            />
          </div>
        )}

        {status === 'permission_required' && (
          <div className="rounded-lg bg-[#FFFBEB] border border-[#F5D08A] p-3.5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#92400E] leading-relaxed">
              APK downloaded. Enable &ldquo;Install unknown apps&rdquo; for CTVS Companion in Android Settings, then tap Install APK.
            </p>
            <button
              type="button"
              onClick={() => void retryInstallDownloaded()}
              className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-[#1A5C6B] hover:bg-[#144A56] rounded-lg cursor-pointer whitespace-nowrap"
            >
              Install APK
            </button>
          </div>
        )}

        {updateAvailable && latestRelease && status !== 'downloading' && status !== 'permission_required' && (
          <div className="rounded-lg bg-[#EDF5F6] border border-[#C6DCE0] p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-[#132028]">
                Update available: <span className="font-mono text-[#164C59]">v{latestRelease.versionName}</span>
              </div>
              <div className="text-xs text-[#485B66]">{latestRelease.notes}</div>
            </div>
            <button
              type="button"
              onClick={() => void startDownloadAndInstall()}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-[#1A5C6B] hover:bg-[#144A56] rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isNativeAndroid ? 'Download & Install' : 'Download Android APK'}</span>
            </button>
          </div>
        )}

        {status === 'up_to_date' && (
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0F5B58]">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {configuredRepo
                ? 'You are running the latest published release.'
                : 'Updates activate automatically once built via GitHub Actions.'}
            </span>
          </div>
        )}

        {status === 'error' && errorMessage && (
          <p className="text-xs text-[#92400E] font-medium">{errorMessage}</p>
        )}

        {!isNativeAndroid && latestRelease && !updateAvailable && (
          <div className="pt-2 border-t border-[#EEF3F4] flex flex-wrap items-center justify-between gap-2 text-xs text-[#485B66]">
            <span>
              Latest Android APK release: <strong className="font-mono text-[#132028]">v{latestRelease.versionName}</strong>
            </span>
            <button
              type="button"
              onClick={() => void startDownloadAndInstall()}
              className="font-semibold text-[#1A5C6B] hover:text-[#114B59] underline underline-offset-2 cursor-pointer"
            >
              Download CTVS-Companion.apk
            </button>
          </div>
        )}
      </section>

      {/* Primary Literature References */}
      <section className="bg-white border border-[#D5E0E2] rounded-xl p-5 space-y-2.5">
        <div className="flex items-center gap-2 text-[#132028]">
          <BookOpen className="w-4 h-4 text-[#1A5C6B]" aria-hidden="true" />
          <h2 className="text-sm font-bold tracking-tight">Primary References</h2>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#485B66]">
          <ExternalRefLink href="https://pubmed.ncbi.nlm.nih.gov/10476831/">
            Daubeney et al. 1999 — Cardiol Young (PMID 10476831)
          </ExternalRefLink>
          <ExternalRefLink href="https://pubmed.ncbi.nlm.nih.gov/20451803/">
            ASE Pediatric Quantification Guidelines (PMID 20451803)
          </ExternalRefLink>
          <ExternalRefLink href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3487208/">
            Chubb &amp; Simpson 2012 — Z-Score Review (PMC3487208)
          </ExternalRefLink>
        </div>
      </section>
    </div>
  );
};
