import { useEffect, useState } from 'react';

export type LayoutProfile = 'desktop' | 'tablet' | 'mobile';
export type LayoutPreference = 'auto' | LayoutProfile;

export interface BrowserAgentInfo {
  browserName: string;
  osName: string;
  isTouch: boolean;
  coarsePointer: boolean;
  viewportWidth: number;
  viewportHeight: number;
  userAgent: string;
  detectedProfile: LayoutProfile;
  detectionReason: string;
}

interface NavigatorUAData {
  mobile?: boolean;
  platform?: string;
  brands?: Array<{ brand: string; version: string }>;
}

function detectBrowserName(ua: string): string {
  if (/Edg\//i.test(ua)) return 'Microsoft Edge';
  if (/OPR\//i.test(ua) || /Opera/i.test(ua)) return 'Opera';
  if (/SamsungBrowser/i.test(ua)) return 'Samsung Internet';
  if (/Firefox\//i.test(ua) || /FxiOS/i.test(ua)) return 'Firefox';
  if (/CriOS/i.test(ua) || /Chrome\//i.test(ua)) return 'Chrome';
  if (/Safari\//i.test(ua)) return 'Safari';
  return 'Web Browser';
}

function detectOSName(ua: string, maxTouchPoints: number): string {
  if (/iPhone|iPod/i.test(ua)) return 'iOS';
  if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && maxTouchPoints > 1)) return 'iPadOS';
  if (/Android/i.test(ua)) return 'Android';
  if (/CrOS/i.test(ua)) return 'ChromeOS';
  if (/Windows/i.test(ua)) return 'Windows';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'macOS';
  if (/Linux/i.test(ua)) return 'Linux';
  return 'Unknown OS';
}

export function inspectBrowserAgent(): BrowserAgentInfo {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      browserName: 'Web Browser',
      osName: 'Desktop',
      isTouch: false,
      coarsePointer: false,
      viewportWidth: 1440,
      viewportHeight: 900,
      userAgent: '',
      detectedProfile: 'desktop',
      detectionReason: 'Default desktop workstation profile',
    };
  }

  const ua = navigator.userAgent || '';
  const uaData = (navigator as Navigator & { userAgentData?: NavigatorUAData }).userAgentData;
  const maxTouchPoints = navigator.maxTouchPoints || 0;
  const coarsePointer =
    typeof window.matchMedia === 'function' ? window.matchMedia('(pointer: coarse)').matches : false;
  const isTouch = maxTouchPoints > 0 || coarsePointer || 'ontouchstart' in window;
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  const browserName = detectBrowserName(ua);
  const osName = detectOSName(ua, maxTouchPoints);

  const isMobileUA =
    Boolean(uaData?.mobile) ||
    /iPhone|iPod|Windows Phone|IEMobile|Opera Mini|Mobile Safari/i.test(ua) ||
    (/Android/i.test(ua) && /Mobile/i.test(ua));

  const isTabletUA =
    !isMobileUA &&
    (/iPad|Tablet|PlayBook|Silk/i.test(ua) ||
      (/Android/i.test(ua) && !/Mobile/i.test(ua)) ||
      (/Macintosh/i.test(ua) && maxTouchPoints > 1));

  let detectedProfile: LayoutProfile = 'desktop';
  let detectionReason = 'Desktop user-agent & wide viewport';

  if (isMobileUA || viewportWidth < 720) {
    detectedProfile = 'mobile';
    detectionReason = isMobileUA
      ? `Mobile user-agent (${browserName} on ${osName})`
      : `Compact viewport (${viewportWidth}px)`;
  } else if (isTabletUA || (viewportWidth >= 720 && viewportWidth < 1100)) {
    detectedProfile = 'tablet';
    detectionReason = isTabletUA
      ? `Tablet touch agent (${browserName} on ${osName})`
      : `Mid-width viewport (${viewportWidth}px)`;
  } else {
    detectedProfile = 'desktop';
    detectionReason = `Desktop agent (${browserName} on ${osName}, ${viewportWidth}px)`;
  }

  return {
    browserName,
    osName,
    isTouch,
    coarsePointer,
    viewportWidth,
    viewportHeight,
    userAgent: ua,
    detectedProfile,
    detectionReason,
  };
}

const STORAGE_KEY = 'daubeney_layout_pref_v1';

export function useBrowserAgentLayout() {
  const [agentInfo, setAgentInfo] = useState<BrowserAgentInfo>(() => inspectBrowserAgent());
  const [preference, setPreference] = useState<LayoutPreference>(() => {
    if (typeof window === 'undefined') return 'auto';
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'auto' || saved === 'desktop' || saved === 'tablet' || saved === 'mobile') {
        return saved;
      }
    } catch {
      // Ignore storage failures in restricted contexts
    }
    return 'auto';
  });

  useEffect(() => {
    const update = () => setAgentInfo(inspectBrowserAgent());
    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    const mq = window.matchMedia?.('(pointer: coarse)');
    mq?.addEventListener?.('change', update);

    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      mq?.removeEventListener?.('change', update);
    };
  }, []);

  const updatePreference = (next: LayoutPreference) => {
    setPreference(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures
    }
  };

  const activeLayout: LayoutProfile =
    preference === 'auto' ? agentInfo.detectedProfile : preference;

  return {
    agentInfo,
    preference,
    setPreference: updatePreference,
    activeLayout,
  };
}
