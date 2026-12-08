import { isDemoActive, useDemoMode } from '../../lib/demoMode';
import { setDemoSheetOpen } from './demoSheet';
import { scenarioLabel } from './scenarios';
import styles from './DemoPill.module.css';

/**
 * Shows on every screen while Demo Mode is doing something, so a tester
 * never forgets it is on (SPEC §8.1). Tapping it opens the controls.
 */
export function DemoPill() {
  const [settings] = useDemoMode();
  if (!isDemoActive(settings)) return null;
  const parts = [
    settings.scenario ? scenarioLabel(settings.scenario) : null,
    settings.latencyMs > 0 ? `${settings.latencyMs / 1000}s delay` : null,
  ].filter(Boolean);
  return (
    <div className={styles.wrap}>
      <button
        id="demo-pill"
        type="button"
        className={styles.pill}
        onClick={() => setDemoSheetOpen(true)}
      >
        <span className={styles.dot} aria-hidden="true" />
        Demo: {parts.join(' · ')}
        <span className="visually-hidden">. Change Demo Mode</span>
      </button>
    </div>
  );
}
