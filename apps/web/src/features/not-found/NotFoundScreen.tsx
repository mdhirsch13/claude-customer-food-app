import { Link } from 'react-router';
import { useDocumentTitle } from '../../lib/hooks';
import { StatusPanel } from '../../ui/StatusPanel';
import styles from '../cart/CartScreen.module.css';

export function NotFoundScreen() {
  useDocumentTitle('Page not found');
  return (
    <div style={{ paddingTop: 64 }}>
      <h1 className="visually-hidden">Page not found</h1>
      <StatusPanel
        title="We couldn't find that page"
        actions={
          <Link to="/" className={styles.browse}>
            Go home
          </Link>
        }
      >
        The link may be broken, or the page may have moved.
      </StatusPanel>
    </div>
  );
}
