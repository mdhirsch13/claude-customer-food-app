import type { Image } from '@food/shared';
import { useRef, useState } from 'react';
import { FoodImage } from '../../ui/FoodImage';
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
    track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
  };

  return (
    <section className={styles.carousel} aria-roledescription="carousel" aria-label={label}>
      <div
        ref={trackRef}
        className={styles.track}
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
          >
            <FoodImage
              src={img.url}
              alt={img.alt}
              hint={i === 0 ? hint : img.alt}
              className={styles.image}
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
            onClick={() => goTo(index - 1)}
          >
            <ChevronLeftIcon />
          </button>
          <button
            type="button"
            className={`${styles.arrow} ${styles.next}`}
            aria-label="Next photo"
            disabled={index === images.length - 1}
            onClick={() => goTo(index + 1)}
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
