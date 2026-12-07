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
  if (online) return null;
  return (
    <div className={styles.banner} role="status">
      <OfflineIcon size={18} />
      You're offline. Some info may be out of date.
    </div>
  );
}
