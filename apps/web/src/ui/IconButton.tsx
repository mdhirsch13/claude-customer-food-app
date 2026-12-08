import { useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import styles from './IconButton.module.css';

type Variant = 'soft' | 'dark' | 'floating';

interface CommonProps {
  /** Required: the button has no visible text (SPEC §9). */
  label: string;
  variant?: Variant;
  badge?: number;
  children: ReactNode;
}

/**
 * The count in the corner. When it changes after the screen opened (an item
 * was added), it gives a small bump (SPEC §11); keying by the value replays
 * the animation on each change, but not on arrival at a screen.
 */
function Badge({ value, bump }: { value: number; bump: boolean }) {
  return (
    <span
      key={value}
      className={[styles.badge, bump && styles.bump].filter(Boolean).join(' ')}
      aria-hidden="true"
    >
      {value > 9 ? '9+' : value}
    </span>
  );
}

function Content({ badge = 0, children }: Pick<CommonProps, 'badge' | 'children'>) {
  // Remembered here rather than in the badge, which only appears once the
  // count is above 0, so the first item (0 to 1) bumps too.
  const [atMount] = useState(badge);
  return (
    <>
      {children}
      {badge ? <Badge value={badge} bump={badge !== atMount} /> : null}
    </>
  );
}

export function IconButton({
  label,
  variant = 'soft',
  badge,
  children,
  className,
  ...props
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      className={[styles.button, styles[variant], className].filter(Boolean).join(' ')}
      {...props}
    >
      <Content badge={badge}>{children}</Content>
    </button>
  );
}

export function IconLink({
  label,
  variant = 'soft',
  badge,
  children,
  className,
  ...props
}: CommonProps & Omit<LinkProps, 'children'>) {
  return (
    <Link
      aria-label={label}
      className={[styles.button, styles[variant], className].filter(Boolean).join(' ')}
      {...props}
    >
      <Content badge={badge}>{children}</Content>
    </Link>
  );
}
