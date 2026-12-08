import { formatCents, type Order } from '@food/shared';
import { Link } from 'react-router';
import { formatWhen } from '../../lib/time';
import { FoodImage } from '../../ui/FoodImage';
import { STEP_LABELS } from './orderStatusText';
import styles from './OrderCard.module.css';

/** "2× Margherita, 1× Pepperoni". */
export function itemSummary(order: Order): string {
  return order.items.map((item) => `${item.quantity}× ${item.name}`).join(', ');
}

type Tone = 'active' | 'done' | 'cancelled';
const tone = (order: Order): Tone =>
  order.status === 'cancelled' ? 'cancelled' : order.isActive ? 'active' : 'done';

/** One order in the history: the whole card opens its status page. */
export function OrderCard({ order }: { order: Order }) {
  return (
    <Link to={`/orders/${order.id}`} className={styles.card}>
      <FoodImage
        src={order.restaurant.imageUrl}
        alt=""
        hint={[order.restaurant.name, ...order.items.map((i) => i.name)]}
        className={styles.image}
        sizes="72px"
      />
      <span className={styles.body}>
        <span className={styles.top}>
          <span className={styles.restaurant}>{order.restaurant.name}</span>
          <span className={styles.pill} data-tone={tone(order)}>
            {STEP_LABELS[order.status]}
          </span>
        </span>
        <span className={styles.meta}>
          {formatWhen(order.placedAt)} · {order.shortCode}
        </span>
        <span className={styles.summary}>{itemSummary(order)}</span>
        <span className={styles.total}>{formatCents(order.totalCents)}</span>
      </span>
    </Link>
  );
}
