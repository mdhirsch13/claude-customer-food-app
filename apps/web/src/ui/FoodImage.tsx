import { useState } from 'react';
import styles from './FoodImage.module.css';

const EMOJI_BY_KEYWORD: [RegExp, string][] = [
  [/pizza|margherita|pepperoni|funghi/i, '🍕'],
  [/burger|smokin|rockin/i, '🍔'],
  [/hot.dog|dog|bratwurst/i, '🌭'],
  [/sandwich|club|panini|cheesesteak|grilled.cheese/i, '🥪'],
  [/wings|chicken|tenders|coop/i, '🍗'],
  [/salad|green/i, '🥗'],
  [/cake|cheesecake|brownie|dessert|treat/i, '🍰'],
  [/soda|lemonade|coffee|milkshake|drinks|cafe/i, '🥤'],
];

function emojiFor(hint: string): string {
  return EMOJI_BY_KEYWORD.find(([pattern]) => pattern.test(hint))?.[1] ?? '🍽️';
}

interface FoodImageProps {
  /** Null when the photo isn't installed yet (D10): the placeholder shows at once. */
  src: string | null;
  alt: string;
  /** What the picture shows, e.g. the dish name. Picks the placeholder illustration. */
  hint: string;
  className?: string;
  /** Above-the-fold images load eagerly; everything else is lazy. */
  priority?: boolean;
}

/**
 * An image that degrades to a friendly illustrated placeholder if the photo
 * is missing or fails to load, instead of a broken-image icon.
 */
export function FoodImage({ src, alt, hint, className, priority = false }: FoodImageProps) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={[styles.frame, className].filter(Boolean).join(' ')}>
      {failed || !src ? (
        <div
          className={styles.fallback}
          role={alt ? 'img' : undefined}
          aria-label={alt || undefined}
        >
          <span aria-hidden="true">{emojiFor(hint)}</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
