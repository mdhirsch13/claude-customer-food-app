import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ChevronRightIcon } from './icons';
import styles from './Section.module.css';

interface SectionProps {
  title: ReactNode;
  /** "See all" destination, if any. */
  seeAllTo?: string;
  seeAllLabel?: string;
  children: ReactNode;
  id?: string;
}

export function Section({ title, seeAllTo, seeAllLabel, children, id }: SectionProps) {
  const headingId = id ? `${id}-heading` : undefined;
  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <div className={styles.header}>
        <h2 id={headingId} className={styles.title}>
          {title}
        </h2>
        {seeAllTo ? (
          <Link to={seeAllTo} className={styles.seeAll} aria-label={seeAllLabel}>
            See All <ChevronRightIcon size={18} />
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}
