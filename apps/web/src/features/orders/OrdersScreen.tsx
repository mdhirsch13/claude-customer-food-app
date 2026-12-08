import type { Order } from '@food/shared';
import { useQuery } from '@tanstack/react-query';
import { ordersQuery } from '../../api/orders';
import { useDocumentTitle } from '../../lib/hooks';
import { ButtonLink } from '../../ui/ButtonLink';
import { BagIcon } from '../../ui/icons';
import { LoadingRegion, Skeleton } from '../../ui/Skeleton';
import { ErrorState, StatusPanel } from '../../ui/StatusPanel';
import { ScreenHeader } from '../catalog/ScreenHeader';
import { OrderCard } from './OrderCard';
import styles from './OrdersScreen.module.css';

/** This browser's orders: the ones still on their way first, then past ones (SPEC §1, §9). */
export function OrdersScreen() {
  useDocumentTitle('Orders');
  const query = useQuery(ordersQuery());
  const orders = query.data;

  return (
    <div className={styles.screen}>
      <ScreenHeader title={<h1 className={styles.title}>Orders</h1>} />
      <div className={styles.content}>
        {orders ? (
          orders.length === 0 ? (
            <StatusPanel
              icon={<BagIcon size={28} />}
              title="No orders yet"
              actions={<ButtonLink to="/">Browse restaurants</ButtonLink>}
            >
              Orders you place on this device will show up here.
            </StatusPanel>
          ) : (
            <>
              <OrderList
                id="active-orders"
                title="In progress"
                orders={orders.filter((o) => o.isActive)}
              />
              <OrderList
                id="past-orders"
                title="Past orders"
                orders={orders.filter((o) => !o.isActive)}
              />
            </>
          )
        ) : query.isError ? (
          <ErrorState error={query.error} what="your orders" onRetry={() => void query.refetch()} />
        ) : (
          <LoadingRegion label="Loading your orders">
            <div className={styles.list}>
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} style={{ height: 96, borderRadius: 16 }} />
              ))}
            </div>
          </LoadingRegion>
        )}
      </div>
    </div>
  );
}

function OrderList({ id, title, orders }: { id: string; title: string; orders: Order[] }) {
  if (orders.length === 0) return null;
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className={styles.heading}>
        {title}
      </h2>
      <ul className={styles.list}>
        {orders.map((order) => (
          <li key={order.id}>
            <OrderCard order={order} />
          </li>
        ))}
      </ul>
    </section>
  );
}
