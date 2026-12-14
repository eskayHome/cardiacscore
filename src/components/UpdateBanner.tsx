import React from 'react';
import { Download, RefreshCw, ShieldAlert, X } from 'lucide-react';
import { useAppUpdate } from '../context/UpdateContext';

export const UpdateBanner: React.FC = () => {
  const {
    isNativeAndroid,
    updateAvailable,
    latestRelease,
    status,
    downloadPercent,
    errorMessage,
    bannerDismissed,
    dismissBanner,
    startDownloadAndInstall,
    retryInstallDownloaded,
  } = useAppUpdate();

  if (!updateAvailable || !latestRelease || bannerDismissed) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="mb-5 bg-[#EDF5F6] border border-[#9CC5CD] rounded-xl px-4 py-3.5 no-print"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 text-sm font-bold text-[#132028]">
            <Download className="w-4 h-4 text-[#1A5C6B] shrink-0" aria-hidden="true" />
            <span>
              CTVS Companion update ready ·{' '}
              <span className="font-mono text-[#164C59]">v{latestRelease.versionName}</span>
            </span>
          </div>

          {status === 'downloading' ? (
            <div className="space-y-1.5 pt-0.5">
              <div className="text-xs font-semibold text-[#164C59] font-mono tabular-nums">
                Downloading APK… {downloadPercent > 0 ? `${downloadPercent}%` : ''}
              </div>
              <progress
                value={Math.max(8, downloadPercent)}
                max={100}
                aria-label="APK download progress"
                className="w-full max-w-xs h-2 accent-[#1A5C6B] rounded-full overflow-hidden"
              />
            </div>
          ) : status === 'permission_required' ? (
            <p className="text-xs text-[#92400E] font-medium flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                Allow &ldquo;Install unknown apps&rdquo; for CTVS Companion in Android Settings, then tap Install APK.
              </span>
            </p>
          ) : status === 'installer_launched' ? (
            <p className="text-xs text-[#0F5B58] font-medium">
              APK downloaded — confirm the update prompt in Android to finish installing.
            </p>
          ) : status === 'error' && errorMessage ? (
            <p className="text-xs text-[#B91C1C] font-medium">{errorMessage}</p>
          ) : (
            <p className="text-xs text-[#485B66] truncate">{latestRelease.notes}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {status === 'permission_required' || status === 'installer_launched' ? (
            <button
              type="button"
              onClick={() => void retryInstallDownloaded()}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-[#1A5C6B] hover:bg-[#144A56] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Install APK</span>
            </button>
          ) : status !== 'downloading' ? (
            <button
              type="button"
              onClick={() => void startDownloadAndInstall()}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-[#1A5C6B] hover:bg-[#144A56] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isNativeAndroid ? 'Download & Install' : 'Download APK'}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={dismissBanner}
            aria-label="Dismiss update notice"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#485B66] hover:text-[#132028] hover:bg-white/70 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
