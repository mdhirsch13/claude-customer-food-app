import { DEMO_LATENCIES_MS } from '@food/shared';
import { useQueryClient } from '@tanstack/react-query';
import {
  DEMO_OFF,
  useDemoMode,
  type DemoLatency,
  type DemoScenario,
  type DemoSettings,
} from '../../lib/demoMode';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import { RadioGroup } from '../../ui/RadioGroup';
import { setDemoSheetOpen, useDemoSheetOpen } from './demoSheet';
import { SCENARIOS } from './scenarios';
import styles from './DemoModeSheet.module.css';

const LATENCY_LABELS: Record<DemoLatency, string> = { 0: 'Off', 1500: '1.5s', 5000: '5s' };

/** Where focus goes when the sheet closes: the Demo pill if it shows, else the screen title. */
function returnFocus(event: Event) {
  event.preventDefault();
  const pill = document.getElementById('demo-pill');
  if (pill) {
    pill.focus();
    return;
  }
  // A heading only takes focus with a tabindex; without one, focus would land on the body.
  const heading = document.querySelector<HTMLElement>('main h1');
  if (!heading) return;
  heading.tabIndex = -1;
  heading.focus();
}

/**
 * The Demo Mode controls (SPEC §8.1, D6): a network delay and one failure
 * scenario at a time. A change applies at once, and every screen refetches
 * so the tester sees it without reloading.
 */
export function DemoModeSheet() {
  const open = useDemoSheetOpen();
  const [settings, setSettings] = useDemoMode();
  const queryClient = useQueryClient();

  function update(next: DemoSettings) {
    setSettings(next);
    void queryClient.invalidateQueries();
  }
  const setScenario = (scenario: DemoScenario | null) => update({ ...settings, scenario });
  const setLatency = (latencyMs: DemoLatency) => update({ ...settings, latencyMs });

  return (
    <Dialog
      open={open}
      onOpenChange={setDemoSheetOpen}
      title="Demo Mode"
      description="Make the app fail on purpose, to see how it copes. Changes apply right away."
      variant="sheet"
      onCloseAutoFocus={returnFocus}
    >
      <div className={styles.body}>
        <section aria-labelledby="demo-latency-heading">
          <h3 id="demo-latency-heading" className={styles.heading}>
            Slow network
          </h3>
          <RadioGroup
            aria-labelledby="demo-latency-heading"
            className={styles.segmented}
            onValueChange={(value) => setLatency(Number(value) as DemoLatency)}
          >
            {DEMO_LATENCIES_MS.map((ms) => (
              <button
                key={ms}
                type="button"
                role="radio"
                aria-checked={settings.latencyMs === ms}
                data-value={ms}
                className={styles.segment}
                onClick={() => setLatency(ms)}
              >
                {LATENCY_LABELS[ms]}
              </button>
            ))}
          </RadioGroup>
          <p className={styles.note}>Every response waits this long, to show loading states.</p>
        </section>

        <section aria-labelledby="demo-scenario-heading">
          <h3 id="demo-scenario-heading" className={styles.heading}>
            Scenario
          </h3>
          <RadioGroup
            aria-labelledby="demo-scenario-heading"
            className={styles.scenarios}
            onValueChange={(value) =>
              setScenario(value === 'none' ? null : (value as DemoScenario))
            }
          >
            {[{ id: 'none', label: 'None', note: 'Everything works.' }, ...SCENARIOS].map((s) => {
              const checked = (settings.scenario ?? 'none') === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  data-value={s.id}
                  className={styles.option}
                  onClick={() => setScenario(s.id === 'none' ? null : (s.id as DemoScenario))}
                >
                  <span className={styles.radio} aria-hidden="true" />
                  <span>
                    <strong>{s.label}</strong>
                    <span className={styles.optionNote}>{s.note}</span>
                  </span>
                </button>
              );
            })}
          </RadioGroup>
        </section>

        <Button variant="secondary" onClick={() => update(DEMO_OFF)}>
          Reset all
        </Button>
      </div>
    </Dialog>
  );
}
