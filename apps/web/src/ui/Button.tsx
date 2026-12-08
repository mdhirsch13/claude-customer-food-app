import type { ButtonHTMLAttributes, Ref } from 'react';
import styles from './Button.module.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'text';
  /** Full width. */
  block?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({ variant = 'primary', block = false, className, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={[styles.button, styles[variant], block && styles.block, className]
        .filter(Boolean)
        .join(' ')}
      {...props}
    />
  );
}
