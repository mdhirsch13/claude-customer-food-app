import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import styles from './IconButton.module.css';

type Variant = 'soft' | 'dark' | 'floating' | 'brand';

interface CommonProps {
  /** Required: the button has no visible text (SPEC §9). */
  label: string;
  variant?: Variant;
  badge?: number;
  children: ReactNode;
}

function Content({ badge, children }: Pick<CommonProps, 'badge' | 'children'>) {
  return (
    <>
      {children}
      {badge ? (
        <span className={styles.badge} aria-hidden="true">
          {badge > 9 ? '9+' : badge}
        </span>
      ) : null}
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
