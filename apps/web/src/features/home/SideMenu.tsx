import { Link } from 'react-router';
import { Dialog } from '../../ui/Dialog';
import styles from './SideMenu.module.css';

/** Side drawer from the Home menu button. Orders and Demo Mode join it in M4. */
export function SideMenu({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const close = () => onOpenChange(false);
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Menu" variant="drawer">
      <nav aria-label="Main">
        <ul className={styles.links}>
          <li>
            <Link to="/" onClick={close}>
              Home
            </Link>
          </li>
          <li>
            <Link to="/categories" onClick={close}>
              All categories
            </Link>
          </li>
          <li>
            <Link to="/results" onClick={close}>
              All restaurants
            </Link>
          </li>
          <li>
            <Link to="/cart" onClick={close}>
              Your cart
            </Link>
          </li>
        </ul>
      </nav>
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
