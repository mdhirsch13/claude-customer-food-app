import { formatCents, type Order } from '@food/shared';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { orderQuery } from '../../api/orders';
import { useDocumentTitle } from '../../lib/hooks';
import { Button } from '../../ui/Button';
import { ButtonLink } from '../../ui/ButtonLink';
import { ChevronRightIcon } from '../../ui/icons';
import { LoadingRegion, Skeleton } from '../../ui/Skeleton';
import { ErrorState } from '../../ui/StatusPanel';
import { ScreenHeader } from '../catalog/ScreenHeader';
import { OrderTracker } from './OrderTracker';
import { STATUS_HEADLINES, statusDetail } from './orderStatusText';
import { useOrderAgain } from './useOrderAgain';
import styles from './OrderStatusScreen.module.css';

/**
 * Where an order is now (SPEC §1, §9). Polls while the order is active, so the
 * tracker moves on its own; a failed poll keeps the last status on screen.
 */
export function OrderStatusScreen() {
  const { orderId = '' } = useParams();
  const query = useQuery(orderQuery(orderId));
  const order = query.data;
  useDocumentTitle(order ? `Order ${order.shortCode}` : 'Order');

  return (
    <div className={styles.screen}>
      <ScreenHeader
        title={<h1 className={styles.title}>{order ? `Order ${order.shortCode}` : 'Order'}</h1>}
      />
      <div className={styles.content}>
        {order ? (
          <OrderDetails order={order} reconnecting={query.isError} />
        ) : query.isError ? (
          <ErrorState
            error={query.error}
            what="this order"
            onRetry={() => void query.refetch()}
            extraAction={<ButtonLink to="/orders">See your orders</ButtonLink>}
          />
        ) : (
          <LoadingRegion label="Loading your order">
            <div className={styles.loading}>
              <Skeleton style={{ height: 28, width: '70%' }} />
              <Skeleton style={{ height: 18, width: '50%' }} />
              <Skeleton style={{ height: 180, borderRadius: 16 }} />
            </div>
          </LoadingRegion>
        )}
      </div>
    </div>
  );
}

function OrderDetails({ order, reconnecting }: { order: Order; reconnecting: boolean }) {
  const headline = STATUS_HEADLINES[order.status];
  return (
    <>
      <section className={styles.hero} aria-labelledby="order-headline">
        <h2 id="order-headline" className={styles.headline}>
          {headline}
        </h2>
        <p className={styles.detail}>{statusDetail(order)}</p>
        {reconnecting ? (
          <p className={styles.reconnecting}>Reconnecting… the status may be out of date.</p>
        ) : null}
        {/* Announced when the status changes while the page is open. */}
        <p className="visually-hidden" role="status">
          {headline}
        </p>
      </section>

      <OrderTracker order={order} />

      <section className={styles.card} aria-labelledby="order-summary-heading">
        <h2 id="order-summary-heading" className={styles.cardTitle}>
          <Link to={`/restaurants/${order.restaurant.id}`} className={styles.restaurant}>
            {order.restaurant.name}
            <ChevronRightIcon size={16} />
          </Link>
        </h2>
        <p className={styles.fulfillment}>
          {order.fulfillment === 'delivery'
            ? `Delivery to ${order.addressLabel ?? 'your address'} · Pay on delivery`
            : 'Pick up at the restaurant · Pay when you pick up'}
        </p>
        <ul className={styles.items}>
          {order.items.map((item, index) => {
            const choices = [item.sizeLabel, ...item.optionNames].filter(Boolean).join(', ');
            return (
              <li key={index} className={styles.item}>
                <span className={styles.quantity}>{item.quantity}×</span>
                <span className={styles.itemText}>
                  <span className={styles.itemName}>{item.name}</span>
                  {choices ? <span className={styles.choices}>{choices}</span> : null}
                </span>
                <span className={styles.price}>
                  {formatCents(item.unitPriceCents * item.quantity)}
                </span>
              </li>
            );
          })}
        </ul>
        <dl className={styles.totals}>
          <div className={styles.row}>
            <dt>Subtotal</dt>
            <dd>{formatCents(order.subtotalCents)}</dd>
          </div>
          {order.fulfillment === 'delivery' ? (
            <div className={styles.row}>
              <dt>Delivery fee</dt>
              <dd>{order.deliveryFeeCents === 0 ? 'Free' : formatCents(order.deliveryFeeCents)}</dd>
            </div>
          ) : null}
          <div className={[styles.row, styles.total].join(' ')}>
            <dt>Total</dt>
            <dd>{formatCents(order.totalCents)}</dd>
          </div>
        </dl>
      </section>

      {order.isActive ? (
        <div className={styles.actions}>
          <ButtonLink to="/" className={styles.home}>
            Back to home
          </ButtonLink>
          <Link to="/orders" className={styles.textLink}>
            See all orders
          </Link>
        </div>
      ) : (
        <FinishedActions order={order} />
      )}
    </>
  );
}

/** Once an order is over, cancelled or not, the main action is to order it again. */
function FinishedActions({ order }: { order: Order }) {
  const { orderAgain, confirmDialog, error } = useOrderAgain(order);
  return (
    <div className={styles.actions}>
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
      <Button block onClick={orderAgain}>
        Order again
      </Button>
      {confirmDialog}
      <Link to="/" className={styles.textLink}>
        Back to home
      </Link>
      <Link to="/orders" className={styles.textLink}>
        See all orders
      </Link>
    </div>
  );
}
