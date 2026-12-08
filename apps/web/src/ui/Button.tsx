import type { ButtonHTMLAttributes, Ref } from 'react';
import styles from './Button.module.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'text';
  /**
   * 'large' is the screen's main action (62px, uppercase), the default for
   * primary. 'regular' is a tap-sized button in sentence case, the default
   * for the rest; two buttons offered side by side should share one size (D12).
   */
  size?: 'large' | 'regular';
  /** Full width. */
  block?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({
  variant = 'primary',
  size = variant === 'primary' ? 'large' : 'regular',
  block = false,
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={[styles.button, styles[variant], styles[size], block && styles.block, className]
        .filter(Boolean)
        .join(' ')}
      {...props}
    />
  );
}
