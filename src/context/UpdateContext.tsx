import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  CONFIGURED_GITHUB_REPO,
  downloadAndInstallApk,
  fetchLatestApkRelease,
  getInstalledAppInfo,
  installDownloadedApkNow,
  isNativeAndroidApp,
  RemoteApkRelease,
} from '../utils/appUpdater';

const AUTO_DL_STORAGE_KEY = 'ctvsCompanionAutoDownloadApkV1';

export type UpdateCheckStatus =
  | 'idle'
  | 'checking'
  | 'up_to_date'
  | 'available'
  | 'downloading'
  | 'permission_required'
  | 'installer_launched'
  | 'error';

export interface UpdateContextValue {
  isNativeAndroid: boolean;
  configuredRepo: string;
  installedVersion: string;
  installedVersionCode: number;
  latestRelease: RemoteApkRelease | null;
  updateAvailable: boolean;
  status: UpdateCheckStatus;
  downloadPercent: number;
  errorMessage: string | null;
  autoDownloadEnabled: boolean;
  setAutoDownloadEnabled: (enabled: boolean) => void;
  bannerDismissed: boolean;
  dismissBanner: () => void;
  checkNow: (options?: { silent?: boolean }) => Promise<void>;
  startDownloadAndInstall: () => Promise<void>;
  retryInstallDownloaded: () => Promise<void>;
}

const UpdateContext = createContext<UpdateContextValue | null>(null);

function loadAutoDownloadPref(): boolean {
  try {
    const raw = localStorage.getItem(AUTO_DL_STORAGE_KEY);
    if (raw === 'false') return false;
    if (raw === 'true') return true;
  } catch {
    // Ignore storage issues
  }
  return true;
}

export const UpdateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isNativeAndroid = isNativeAndroidApp();
  const configuredRepo = CONFIGURED_GITHUB_REPO;

  const [installedVersion, setInstalledVersion] = useState<string>(
    (import.meta.env.VITE_APP_VERSION || '1.0.0').trim()
  );
  const [installedVersionCode, setInstalledVersionCode] = useState<number>(
    Number.parseInt(import.meta.env.VITE_APP_VERSION_CODE || '1', 10) || 1
  );
  const [latestRelease, setLatestRelease] = useState<RemoteApkRelease | null>(null);
  const [status, setStatus] = useState<UpdateCheckStatus>('idle');
  const [downloadPercent, setDownloadPercent] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState<boolean>(false);
  const [autoDownloadEnabled, setAutoDownloadState] = useState<boolean>(() => loadAutoDownloadPref());

  const autoDownloadTriggeredRef = useRef<boolean>(false);
  const installedCodeRef = useRef<number>(installedVersionCode);

  const setAutoDownloadEnabled = useCallback((enabled: boolean) => {
    setAutoDownloadState(enabled);
    try {
      localStorage.setItem(AUTO_DL_STORAGE_KEY, String(enabled));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const runDownloadAndInstall = useCallback(async (release: RemoteApkRelease) => {
    setStatus('downloading');
    setDownloadPercent(0);
    setErrorMessage(null);
    try {
      const outcome = await downloadAndInstallApk(release.apkUrl, (evt) => {
        if (evt.percent >= 0) {
          setDownloadPercent(evt.percent);
        }
      });
      if (outcome === 'permission_required') {
        setStatus('permission_required');
      } else if (outcome === 'installer_launched') {
        setDownloadPercent(100);
        setStatus('installer_launched');
      } else {
        setStatus('available');
      }
    } catch (err) {
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Download failed');
    }
  }, []);

  const checkNow = useCallback(
    async (options?: { silent?: boolean }) => {
      const silent = Boolean(options?.silent);
      if (!configuredRepo) {
        if (!silent) {
          setStatus('up_to_date');
        }
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        if (!silent) {
          setStatus('error');
          setErrorMessage('Device is offline. Connect to check for updates.');
        }
        return;
      }

      if (!silent) {
        setStatus('checking');
        setErrorMessage(null);
      }

      try {
        const info = await getInstalledAppInfo();
        setInstalledVersion(info.versionName);
        setInstalledVersionCode(info.versionCode);
        installedCodeRef.current = info.versionCode;

        const remote = await fetchLatestApkRelease(configuredRepo);
        if (!remote) {
          if (!silent) setStatus('up_to_date');
          return;
        }

        setLatestRelease(remote);
        const isNewer = remote.versionCode > info.versionCode;

        if (isNewer) {
          setBannerDismissed(false);
          setStatus('available');

          // Automatically download and trigger Android installer when on native APK with auto-download enabled
          if (isNativeAndroid && autoDownloadEnabled && !autoDownloadTriggeredRef.current) {
            autoDownloadTriggeredRef.current = true;
            await runDownloadAndInstall(remote);
          }
        } else if (!silent) {
          setStatus('up_to_date');
        }
      } catch (err) {
        if (!silent) {
          setStatus('error');
          setErrorMessage(
            err instanceof Error ? err.message : 'Unable to check for updates right now.'
          );
        }
      }
    },
    [configuredRepo, isNativeAndroid, autoDownloadEnabled, runDownloadAndInstall]
  );

  // Load native installed version & perform silent background update check on launch
  useEffect(() => {
    let active = true;
    getInstalledAppInfo().then((info) => {
      if (!active) return;
      setInstalledVersion(info.versionName);
      setInstalledVersionCode(info.versionCode);
      installedCodeRef.current = info.versionCode;
    });

    if (!configuredRepo) return;

    const timer = window.setTimeout(() => {
      if (active) {
        void checkNow({ silent: true });
      }
    }, 1800);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [configuredRepo, checkNow]);

  const startDownloadAndInstall = useCallback(async () => {
    if (!latestRelease) return;
    await runDownloadAndInstall(latestRelease);
  }, [latestRelease, runDownloadAndInstall]);

  const retryInstallDownloaded = useCallback(async () => {
    try {
      setErrorMessage(null);
      const outcome = await installDownloadedApkNow();
      setStatus(outcome);
    } catch (err) {
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Unable to launch installer.');
    }
  }, []);

  const updateAvailable = Boolean(
    latestRelease && latestRelease.versionCode > installedVersionCode
  );

  return (
    <UpdateContext.Provider
      value={{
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
        bannerDismissed,
        dismissBanner: () => setBannerDismissed(true),
        checkNow,
        startDownloadAndInstall,
        retryInstallDownloaded,
      }}
    >
      {children}
    </UpdateContext.Provider>
  );
};

export function useAppUpdate(): UpdateContextValue {
  const ctx = useContext(UpdateContext);
  if (!ctx) {
    throw new Error('useAppUpdate must be used within an UpdateProvider');
  }
  return ctx;
}
