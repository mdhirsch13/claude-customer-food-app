import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import styles from './Skeleton.module.css';

export function Skeleton({ style, className }: { style?: CSSProperties; className?: string }) {
  return <div className={[styles.skeleton, className].filter(Boolean).join(' ')} style={style} />;
}

/**
 * Becomes true only after `delayMs`. Skeletons wait 150ms before appearing so
 * fast responses don't flash a placeholder (SPEC §8).
 */
function useVisibleAfter(delayMs: number): boolean {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delayMs);
    return () => clearTimeout(timer);
  }, [delayMs]);
  return visible;
}

/** Wraps a loading placeholder: hidden for the first 150ms, then announced politely. */
export function LoadingRegion({ label, children }: { label: string; children: ReactNode }) {
  const visible = useVisibleAfter(150);
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="visually-hidden">{label}</span>
      <div aria-hidden="true" style={{ visibility: visible ? 'visible' : 'hidden' }}>
        {children}
      </div>
    </div>
  );
}
