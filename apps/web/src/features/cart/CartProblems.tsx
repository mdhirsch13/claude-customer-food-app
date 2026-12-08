import type { QuoteResponse } from '@food/shared';
import { AlertIcon } from '../../ui/icons';
import styles from './CartProblems.module.css';

/**
 * What stops this cart being ordered, at the top of the cart (SPEC §1):
 * restaurant-wide problems in the server's words, and a count of lines that
 * need removing (each line says why).
 */
export function CartProblems({ quote }: { quote: QuoteResponse | undefined }) {
  const restaurantWide = quote?.problems.filter((p) => p.lineIndex === null) ?? [];
  const blockedLines = quote?.lines.filter((l) => l.problem !== null).length ?? 0;
  const messages = restaurantWide.map((p) => p.message);
  if (blockedLines > 0) {
    messages.push(
      blockedLines === 1
        ? "1 item in your cart can't be ordered. Remove it to continue."
        : `${blockedLines} items in your cart can't be ordered. Remove them to continue.`,
    );
  }

  // Mounted all the time, so a new problem is announced when it appears.
  return (
    <div role="alert">
      {messages.length > 0 ? (
        <div className={styles.banner}>
          <AlertIcon size={20} className={styles.icon} />
          <ul className={styles.list}>
            {messages.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
