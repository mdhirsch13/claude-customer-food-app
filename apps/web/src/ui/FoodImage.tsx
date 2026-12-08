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

/** The first hint that names a known food wins, so the most specific hint goes first. */
function emojiFor(hints: string[]): string {
  for (const hint of hints) {
    const match = EMOJI_BY_KEYWORD.find(([pattern]) => pattern.test(hint));
    if (match) return match[1];
  }
  return '🍽️';
}

interface FoodImageProps {
  /** Null when the photo isn't installed yet (D10): the placeholder shows at once. */
  src: string | null;
  alt: string;
  /**
   * What the picture shows, e.g. the dish name, or a restaurant's name and then
   * its cuisines. Picks the placeholder illustration.
   */
  hint: string | string[];
  className?: string;
  /** Above-the-fold images load eagerly at high fetch priority; everything else is lazy. */
  priority?: boolean;
  /** Pairs this picture with one on the next screen, so it moves there (SPEC §11). */
  transitionName?: string;
}

/**
 * An image that degrades to a friendly illustrated placeholder if the photo
 * is missing or fails to load, instead of a broken-image icon.
 */
export function FoodImage({
  src,
  alt,
  hint,
  className,
  priority = false,
  transitionName,
}: FoodImageProps) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className={[styles.frame, className].filter(Boolean).join(' ')}
      style={transitionName ? { viewTransitionName: transitionName } : undefined}
    >
      {failed || !src ? (
        <div
          className={styles.fallback}
          role={alt ? 'img' : undefined}
          aria-label={alt || undefined}
        >
          <span aria-hidden="true">{emojiFor(typeof hint === 'string' ? [hint] : hint)}</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          // The first photo on a screen is usually its largest paint, so fetch it ahead of other images.
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
