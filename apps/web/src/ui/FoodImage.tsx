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

/** Widths of the bundled photos and of the smaller copies made for cards (SPEC §12). */
const PHOTO_WIDTHS = {
  dishes: { full: 1200, card: 600 },
  restaurants: { full: 1600, card: 800 },
} as const;

/** A bundled dish or restaurant photo, with the API's optional content version (`?v=`). */
const BUNDLED_PHOTO = /^\/images\/(dishes|restaurants)\/(?:[^/.]+\/)?[^/.?]+\.webp(\?v=[\w-]+)?$/;

/**
 * A srcset offering a bundled dish or restaurant photo and its card-size copy
 * (`<name>.<width>w.webp` beside it), so small cards don't decode the full
 * photo. Dish photos may sit in a restaurant's folder. Null for any other picture.
 */
export function photoSrcSet(src: string): string | null {
  const copy = photoCardCopy(src);
  if (!copy) return null;
  const widths = PHOTO_WIDTHS[src.startsWith('/images/dishes/') ? 'dishes' : 'restaurants'];
  return `${copy} ${widths.card}w, ${src} ${widths.full}w`;
}

/**
 * The card-size copy of a bundled dish or restaurant photo, or null for any
 * other picture. It keeps the photo's version: a copy is remade whenever its photo changes.
 */
export function photoCardCopy(src: string): string | null {
  const match = BUNDLED_PHOTO.exec(src);
  if (!match) return null;
  const folder = match[1] as keyof typeof PHOTO_WIDTHS;
  const version = match[2] ?? '';
  const base = src.slice(0, src.length - version.length - '.webp'.length);
  return `${base}.${PHOTO_WIDTHS[folder].card}w.webp${version}`;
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
  /**
   * How wide the picture is drawn, as an img `sizes` value. Given for small
   * pictures, it lets the browser pick the card-size copy of a photo.
   */
  sizes?: string;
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
  sizes,
  transitionName,
}: FoodImageProps) {
  const [failed, setFailed] = useState(false);
  const srcSet = src && sizes ? photoSrcSet(src) : null;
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
          srcSet={srcSet ?? undefined}
          sizes={srcSet ? sizes : undefined}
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
