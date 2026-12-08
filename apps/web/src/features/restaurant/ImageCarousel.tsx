import type { Image } from '@food/shared';
import { type CSSProperties, useRef, useState } from 'react';
import { FoodImage, photoCardCopy } from '../../ui/FoodImage';
import { ChevronLeftIcon, ChevronRightIcon } from '../../ui/icons';
import styles from './ImageCarousel.module.css';

/**
 * Swipeable photo carousel using native scroll-snap (no library). Dots show
 * position; arrow buttons appear on devices with a mouse. Never auto-advances (SPEC §9).
 */
export function ImageCarousel({
  images,
  label,
  hint,
}: {
  images: Image[];
  label: string;
  /** Picks the placeholder for the first photo (the restaurant itself). */
  hint: string | string[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const target = Math.min(images.length - 1, Math.max(0, i));
    // Jump instead of gliding for people who ask for less motion (SPEC §9).
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({
      left: target * track.clientWidth,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <section className={styles.carousel} aria-roledescription="carousel" aria-label={label}>
      <div
        ref={trackRef}
        className={styles.track}
        // A tab stop so keyboard users can reach the photos and page with the arrow keys (SPEC §4).
        tabIndex={0}
        aria-label={`${label}, use the arrow keys to browse`}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') goTo(index + 1);
          else if (e.key === 'ArrowLeft') goTo(index - 1);
          else return;
          e.preventDefault();
        }}
        onScroll={(e) => {
          const el = e.currentTarget;
          setIndex(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)));
        }}
      >
        {images.map((img, i) => (
          <div
            key={i}
            className={styles.slide}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${images.length}`}
            style={i === 0 ? undefined : backdrop(img.url)}
          >
            <FoodImage
              src={img.url}
              alt={img.alt}
              hint={i === 0 ? hint : img.alt}
              // Dish photos are square: on a wide carousel they sit whole on a backdrop instead of being cropped.
              className={i === 0 ? styles.image : `${styles.image} ${styles.dish}`}
              priority={i === 0}
            />
          </div>
        ))}
      </div>

      {images.length > 1 ? (
        <>
          <button
            type="button"
            className={`${styles.arrow} ${styles.prev}`}
            aria-label="Previous photo"
            disabled={index === 0}
            onClick={() => {
              // This button hides on the first photo, so keep focus on the photos.
              if (index === 1) trackRef.current?.focus();
              goTo(index - 1);
            }}
          >
            <ChevronLeftIcon />
          </button>
          <button
            type="button"
            className={`${styles.arrow} ${styles.next}`}
            aria-label="Next photo"
            disabled={index === images.length - 1}
            onClick={() => {
              if (index === images.length - 2) trackRef.current?.focus();
              goTo(index + 1);
            }}
          >
            <ChevronRightIcon />
          </button>
          <div className={styles.dots} aria-hidden="true">
            {images.map((img, i) => (
              <span key={i} className={i === index ? styles.dotActive : styles.dot} />
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}

/**
 * A dish slide's backdrop on wide screens: its own photo's small copy, blurred
 * (see .dish in the CSS), so the sides take each restaurant's colours.
 */
function backdrop(url: string | null): CSSProperties | undefined {
  const copy = url ? photoCardCopy(url) : null;
  return copy ? ({ '--backdrop': `url("${copy}")` } as CSSProperties) : undefined;
}
