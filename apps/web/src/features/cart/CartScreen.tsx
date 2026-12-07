import { Link } from 'react-router';
import { useDocumentTitle } from '../../lib/hooks';
import { BagIcon } from '../../ui/icons';
import { StatusPanel } from '../../ui/StatusPanel';
import { ScreenHeader } from '../catalog/ScreenHeader';
import styles from './CartScreen.module.css';

/** M2 ships only the cart's empty state; items and checkout arrive in M3. */
export function CartScreen() {
  useDocumentTitle('Cart');
  return (
    <div>
      <ScreenHeader title={<h1 className={styles.title}>Your cart</h1>} />
      <StatusPanel
        icon={<BagIcon size={28} />}
        title="Your cart is empty"
        actions={
          <Link to="/" className={styles.browse}>
            Browse restaurants
          </Link>
        }
      >
        Add something tasty and it will show up here.
      </StatusPanel>
    </div>
  );
}
