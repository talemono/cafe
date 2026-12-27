import { useCallback, useEffect, useState } from 'react';

const DISMISSED_STORAGE_KEY = 'cafeAppInstallDismissed';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: readonly string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt: () => Promise<void>;
}

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

function readDismissed(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return window.localStorage.getItem(DISMISSED_STORAGE_KEY) === 'true'
      || window.localStorage.getItem(DISMISSED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function persistDismissed(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(DISMISSED_STORAGE_KEY, '1');
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

function isStandaloneDisplayMode(): boolean {
  if (typeof window === 'undefined') return false;

  try {
    if (
      typeof window.matchMedia === 'function'
      && window.matchMedia('(display-mode: standalone)').matches
    ) {
      return true;
    }
  } catch {
    // Ignore matchMedia errors.
  }

  return Boolean((window.navigator as NavigatorWithStandalone | undefined)?.standalone);
}

function isIosSafariBrowser(): boolean {
  if (typeof window === 'undefined' || typeof window.navigator === 'undefined') {
    return false;
  }

  const ua = window.navigator.userAgent ?? '';
  const platform = window.navigator.platform ?? '';
  const maxTouchPoints = window.navigator.maxTouchPoints ?? 0;

  const isIosDevice = /iPad|iPhone|iPod/i.test(ua)
    || (platform === 'MacIntel' && maxTouchPoints > 1);
  if (!isIosDevice) return false;

  const isSafari = /Safari/i.test(ua);
  const isWrapperBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(ua);
  return isSafari && !isWrapperBrowser;
}

export interface UsePwaInstallResult {
  canInstallPrompt: boolean;
  showIosTip: boolean;
  isVisible: boolean;
  promptInstall: () => Promise<void>;
  dismiss: () => void;
}

export function usePwaInstall(): UsePwaInstallResult {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(isStandaloneDisplayMode);
  const [isDismissed, setIsDismissed] = useState<boolean>(readDismissed);
  const [isIosSafari] = useState<boolean>(isIosSafariBrowser);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    let mediaQuery: MediaQueryList | null = null;
    const handleDisplayModeChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsStandalone(true);
        setDeferredPrompt(null);
      }
    };

    if (typeof window.matchMedia === 'function') {
      try {
        mediaQuery = window.matchMedia('(display-mode: standalone)');
        if (typeof mediaQuery.addEventListener === 'function') {
          mediaQuery.addEventListener('change', handleDisplayModeChange);
        }
      } catch {
        mediaQuery = null;
      }
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (mediaQuery && typeof mediaQuery.removeEventListener === 'function') {
        mediaQuery.removeEventListener('change', handleDisplayModeChange);
      }
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      if (choice.outcome === 'accepted') {
        setIsStandalone(true);
      }
    } catch {
      setDeferredPrompt(null);
    }
  }, [deferredPrompt]);

  const dismiss = useCallback(() => {
    setIsDismissed(true);
    persistDismissed();
  }, []);

  const canInstallPrompt = deferredPrompt !== null;
  const showIosTip = !isStandalone && !canInstallPrompt && isIosSafari;
  const isVisible = !isDismissed && !isStandalone && (canInstallPrompt || showIosTip);

  return {
    canInstallPrompt,
    showIosTip,
    isVisible,
    promptInstall,
    dismiss,
  };
}
