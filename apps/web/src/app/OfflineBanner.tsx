import { useSyncExternalStore } from 'react';
import { OfflineIcon } from '../ui/icons';
import styles from './OfflineBanner.module.css';

function subscribe(callback: () => void) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

/** Slim banner while the device is offline; cached screens keep working (SPEC §8). */
export function OfflineBanner() {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
  // The live region stays mounted, so screen readers announce the text when it appears.
  return (
    <div className={online ? undefined : styles.banner} role="status">
      {online ? null : (
        <>
          <OfflineIcon size={18} />
          You're offline. Some info may be out of date.
        </>
      )}
    </div>
  );
}
