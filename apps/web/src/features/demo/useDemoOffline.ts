import { onlineManager } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useDemoMode } from '../../lib/demoMode';

/**
 * Demo Mode's `offline` (SPEC §8.1) tells TanStack Query the app is offline,
 * as losing the connection would. Queries then pause and keep their data, so
 * screens already loaded still show instead of turning into error states.
 */
export function useDemoOffline() {
  const [settings] = useDemoMode();
  const demoOffline = settings.scenario === 'offline';
  useEffect(() => {
    onlineManager.setEventListener((setOnline) => {
      const update = () => setOnline(!demoOffline && navigator.onLine);
      update();
      window.addEventListener('online', update);
      window.addEventListener('offline', update);
      return () => {
        window.removeEventListener('online', update);
        window.removeEventListener('offline', update);
      };
    });
  }, [demoOffline]);
}
