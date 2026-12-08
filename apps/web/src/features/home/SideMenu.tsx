import { Link } from 'react-router';
import { Dialog } from '../../ui/Dialog';
import { isDemoActive, useDemoMode } from '../../lib/demoMode';
import { ChevronRightIcon } from '../../ui/icons';
import { setDemoSheetOpen } from '../demo/demoSheet';
import { scenarioLabel } from '../demo/scenarios';
import styles from './SideMenu.module.css';

/** Side drawer from the Home menu button (SPEC §1). */
export function SideMenu({
  open,
  onOpenChange,
  addressLabel,
  onChangeAddress,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  addressLabel: string;
  /** Closes the menu and opens the address sheet. */
  onChangeAddress: () => void;
}) {
  const [demo] = useDemoMode();
  const demoDetail = !isDemoActive(demo)
    ? 'Off'
    : demo.scenario
      ? scenarioLabel(demo.scenario)
      : `${demo.latencyMs / 1000}s delay`;
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Menu" variant="drawer">
      <ul className={styles.items}>
        <li>
          <Link to="/orders" className={styles.item}>
            <span>
              Orders
              <span className={styles.detail}>Track and see past orders</span>
            </span>
            <ChevronRightIcon />
          </Link>
        </li>
        <li>
          <button type="button" className={styles.item} onClick={onChangeAddress}>
            <span>
              Delivery address
              <span className={styles.detail}>{addressLabel}</span>
            </span>
            <ChevronRightIcon />
          </button>
        </li>
        <li>
          <button
            type="button"
            className={styles.item}
            onClick={() => {
              onOpenChange(false);
              setDemoSheetOpen(true);
            }}
          >
            <span>
              Demo Mode
              <span className={styles.detail}>{demoDetail}</span>
            </span>
            <ChevronRightIcon />
          </button>
        </li>
      </ul>
      <section className={styles.about} aria-labelledby="about-heading">
        <h2 id="about-heading">About this demo</h2>
        <p>
          A demo food-ordering app. Restaurants, dishes and prices are made up, and no real orders
          are placed or charged.
        </p>
      </section>
    </Dialog>
  );
}
