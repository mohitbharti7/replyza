import { useState, useEffect, useCallback } from 'react';

let deferredInstallPrompt = null;

/**
 * Tracks browser PWA installability (Chrome/Android beforeinstallprompt & iOS standalone detection).
 */
export function usePwaInstall() {
  const [canInstall, setCanInstall] = useState(Boolean(deferredInstallPrompt));
  const [isInstalled, setIsInstalled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.navigator.standalone === true
    );
  });
  const [isIos] = useState(() => {
    if (typeof navigator === 'undefined') return false;
    return /iphone|ipad|ipod/i.test(navigator.userAgent);
  });

  useEffect(() => {
    const onBeforeInstallPrompt = (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      setCanInstall(true);
    };

    const onAppInstalled = () => {
      deferredInstallPrompt = null;
      setCanInstall(false);
      setIsInstalled(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredInstallPrompt) return { outcome: 'unavailable' };
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    if (choice?.outcome === 'accepted') {
      deferredInstallPrompt = null;
      setCanInstall(false);
    }
    return choice || { outcome: 'dismissed' };
  }, []);

  return { canInstall, isInstalled, isIos, promptInstall };
}
