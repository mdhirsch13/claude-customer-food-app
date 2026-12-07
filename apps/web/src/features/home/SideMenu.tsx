import { Dialog } from '../../ui/Dialog';
import { ChevronRightIcon } from '../../ui/icons';
import styles from './SideMenu.module.css';

/** Side drawer from the Home menu button (SPEC §1). Orders and Demo Mode join it in M4. */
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
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Menu" variant="drawer">
      <ul className={styles.items}>
        <li>
          <button type="button" className={styles.item} onClick={onChangeAddress}>
            <span>
              Delivery address
              <span className={styles.detail}>{addressLabel}</span>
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
