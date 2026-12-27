import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'cafeAppWakeLock';

interface WakeLockSentinelLike {
  released?: boolean;
  release: () => Promise<void>;
  addEventListener: (type: 'release', listener: () => void) => void;
  removeEventListener: (type: 'release', listener: () => void) => void;
}

interface WakeLockApiLike {
  request?: (type: 'screen') => Promise<WakeLockSentinelLike>;
}

function getWakeLockApi(): WakeLockApiLike | undefined {
  if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) {
    return undefined;
  }
  const candidate = (navigator as { wakeLock?: unknown }).wakeLock;
  if (!candidate || typeof candidate !== 'object') {
    return undefined;
  }
  return candidate as WakeLockApiLike;
}

function checkWakeLockSupport(): boolean {
  return Boolean(getWakeLockApi()?.request);
}

function readStoredPreference(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return true;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === 'false') return false;
    return true;
  } catch {
    return true;
  }
}

function persistPreference(enabled: boolean): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, String(enabled));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

export interface UseWakeLockResult {
  isSupported: boolean;
  isActive: boolean;
  isEnabled: boolean;
  toggleEnabled: () => void;
}

export function useWakeLock(shouldKeepAwake: boolean): UseWakeLockResult {
  const [isSupported] = useState<boolean>(checkWakeLockSupport);
  const [isEnabled, setIsEnabled] = useState<boolean>(readStoredPreference);
  const [isActive, setIsActive] = useState<boolean>(false);
  const sentinelRef = useRef<WakeLockSentinelLike | null>(null);

  const toggleEnabled = useCallback(() => {
    setIsEnabled((prev) => {
      const next = !prev;
      persistPreference(next);
      return next;
    });
  }, []);

  useEffect(() => {
    if (!isSupported || !isEnabled || !shouldKeepAwake) {
      return;
    }

    let cancelled = false;

    const handleRelease = () => {
      sentinelRef.current = null;
      if (!cancelled) {
        setIsActive(false);
      }
    };

    const releaseCurrent = async () => {
      const sentinel = sentinelRef.current;
      sentinelRef.current = null;
      if (sentinel) {
        sentinel.removeEventListener('release', handleRelease);
        try {
          await sentinel.release();
        } catch {
          // Ignore release failures.
        }
      }
      if (!cancelled) {
        setIsActive(false);
      }
    };

    const requestLock = async () => {
      if (cancelled || sentinelRef.current) return;
      const wakeLock = getWakeLockApi();
      const requestFn = wakeLock?.request;
      if (!requestFn) return;

      try {
        const sentinel = await requestFn.call(wakeLock, 'screen');
        if (cancelled) {
          try {
            await sentinel.release();
          } catch {
            // Ignore release failures.
          }
          return;
        }
        sentinelRef.current = sentinel;
        sentinel.addEventListener('release', handleRelease);
        setIsActive(true);
      } catch {
        if (!cancelled) {
          setIsActive(false);
        }
      }
    };

    const handleVisibilityChange = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        void requestLock();
      }
    };

    void requestLock();

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    return () => {
      cancelled = true;
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      void releaseCurrent();
      setIsActive(false);
    };
  }, [isSupported, isEnabled, shouldKeepAwake]);

  return {
    isSupported,
    isActive: isSupported && isEnabled && shouldKeepAwake && isActive,
    isEnabled,
    toggleEnabled,
  };
}
