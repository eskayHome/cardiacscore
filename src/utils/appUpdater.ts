import { Capacitor, PluginListenerHandle, registerPlugin } from '@capacitor/core';

export interface InstalledAppInfo {
  versionName: string;
  versionCode: number;
  packageName: string;
}

export interface RemoteApkRelease {
  versionName: string;
  versionCode: number;
  tag: string;
  apkUrl: string;
  notes: string;
  publishedAt?: string;
}

export interface DownloadProgressEvent {
  percent: number;
  downloadedBytes: number;
  totalBytes: number;
}

interface AppUpdaterNativePlugin {
  getAppInfo(): Promise<InstalledAppInfo>;
  fetchJson(options: { url: string }): Promise<{ body: string }>;
  downloadAndInstall(options: { url: string }): Promise<{ status: 'installer_launched' | 'permission_required' }>;
  installDownloadedApk(): Promise<{ status: 'installer_launched' | 'permission_required' }>;
  addListener(
    eventName: 'downloadProgress',
    listenerFunc: (event: DownloadProgressEvent) => void
  ): Promise<PluginListenerHandle>;
}

const AppUpdaterNative = registerPlugin<AppUpdaterNativePlugin>('AppUpdater');

export const CONFIGURED_GITHUB_REPO: string = (
  import.meta.env.VITE_GITHUB_REPO || ''
).trim();

const BUILD_VERSION_NAME: string = (
  import.meta.env.VITE_APP_VERSION || '1.0.0'
).trim();

const BUILD_VERSION_CODE: number =
  Number.parseInt(import.meta.env.VITE_APP_VERSION_CODE || '1', 10) || 1;

export function isNativeAndroidApp(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export async function getInstalledAppInfo(): Promise<InstalledAppInfo> {
  if (isNativeAndroidApp()) {
    try {
      return await AppUpdaterNative.getAppInfo();
    } catch {
      // Fallback to build-time constants if native call fails
    }
  }
  return {
    versionName: BUILD_VERSION_NAME,
    versionCode: BUILD_VERSION_CODE,
    packageName: 'com.ctvscompanion.app',
  };
}

function parseVersionCodeFromTag(tag: string): number {
  const buildMatch = tag.match(/-b(\d+)$/i) || tag.match(/\+(\d+)$/);
  if (buildMatch) {
    return Number.parseInt(buildMatch[1], 10) || 0;
  }
  const semver = tag.replace(/^v/i, '').split('.').map((n) => Number.parseInt(n, 10) || 0);
  if (semver.length >= 3) {
    return semver[0] * 10000 + semver[1] * 100 + semver[2];
  }
  return 0;
}

function parseGitHubReleaseApiPayload(raw: unknown): RemoteApkRelease | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const tag = typeof obj.tag_name === 'string' ? obj.tag_name : '';
  const assets = Array.isArray(obj.assets) ? obj.assets : [];
  const apkAsset = assets.find((a) => {
    if (!a || typeof a !== 'object') return false;
    const name = String((a as Record<string, unknown>).name || '').toLowerCase();
    return name.endsWith('.apk');
  }) as Record<string, unknown> | undefined;

  const apkUrl =
    apkAsset && typeof apkAsset.browser_download_url === 'string'
      ? apkAsset.browser_download_url
      : '';

  if (!apkUrl) return null;

  const versionCode = parseVersionCodeFromTag(tag);
  const versionName = tag.replace(/^v/i, '').replace(/-b(\d+)$/i, '+$1') || 'Latest';
  const notes =
    typeof obj.body === 'string' && obj.body.trim()
      ? obj.body.trim().split('\n')[0]
      : 'New CTVS Companion Android APK release.';
  const publishedAt = typeof obj.published_at === 'string' ? obj.published_at : undefined;

  return {
    versionName,
    versionCode,
    tag,
    apkUrl,
    notes,
    publishedAt,
  };
}

function parseManifestJson(raw: unknown): RemoteApkRelease | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const apkUrl = typeof obj.apkUrl === 'string' ? obj.apkUrl : '';
  const versionCode = Number(obj.versionCode);
  const versionName = typeof obj.versionName === 'string' ? obj.versionName : '';
  if (!apkUrl || !Number.isFinite(versionCode) || versionCode <= 0 || !versionName) {
    return null;
  }
  return {
    versionName,
    versionCode,
    tag: typeof obj.tag === 'string' ? obj.tag : `v${versionName}`,
    apkUrl,
    notes: typeof obj.notes === 'string' ? obj.notes : 'New CTVS Companion update available.',
    publishedAt: typeof obj.publishedAt === 'string' ? obj.publishedAt : undefined,
  };
}

export async function fetchLatestApkRelease(repo: string): Promise<RemoteApkRelease | null> {
  const cleanRepo = repo.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '');
  if (!cleanRepo || !cleanRepo.includes('/')) return null;

  if (isNativeAndroidApp()) {
    // 1. Prefer direct update.json from GitHub Releases (no GitHub API rate limit, native HTTP bypasses CORS)
    try {
      const manifestUrl = `https://github.com/${cleanRepo}/releases/latest/download/update.json`;
      const { body } = await AppUpdaterNative.fetchJson({ url: manifestUrl });
      const parsed = parseManifestJson(JSON.parse(body));
      if (parsed) return parsed;
    } catch {
      // Fallback to GitHub Releases API below
    }

    const apiUrl = `https://api.github.com/repos/${cleanRepo}/releases/latest`;
    const { body } = await AppUpdaterNative.fetchJson({ url: apiUrl });
    return parseGitHubReleaseApiPayload(JSON.parse(body));
  }

  // Web browser: query CORS-enabled GitHub Releases API
  const response = await fetch(`https://api.github.com/repos/${cleanRepo}/releases/latest`, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const data = await response.json();
  return parseGitHubReleaseApiPayload(data);
}

export async function downloadAndInstallApk(
  apkUrl: string,
  onProgress?: (event: DownloadProgressEvent) => void
): Promise<'installer_launched' | 'permission_required' | 'web_download'> {
  if (isNativeAndroidApp()) {
    let listener: PluginListenerHandle | null = null;
    try {
      if (onProgress) {
        listener = await AppUpdaterNative.addListener('downloadProgress', onProgress);
      }
      const res = await AppUpdaterNative.downloadAndInstall({ url: apkUrl });
      return res.status;
    } finally {
      if (listener) {
        await listener.remove();
      }
    }
  }

  // Web fallback: trigger direct APK file download via hidden anchor (avoids window.open)
  const link = document.createElement('a');
  link.href = apkUrl;
  link.download = 'CTVS-Companion.apk';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return 'web_download';
}

export async function installDownloadedApkNow(): Promise<'installer_launched' | 'permission_required'> {
  const res = await AppUpdaterNative.installDownloadedApk();
  return res.status;
}
