import type { ButtonHTMLAttributes, ReactNode } from 'react';
import styles from './Chip.module.css';

interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  selected?: boolean;
  /**
   * How selection is announced. 'pressed' for independent toggles (aria-pressed);
   * 'radio' when the chip is one choice of a radiogroup (role="radio" + aria-checked).
   */
  mode?: 'pressed' | 'radio' | 'none';
  size?: 'md' | 'lg';
  children: ReactNode;
}

export function Chip({
  selected = false,
  mode = 'pressed',
  size = 'md',
  className,
  children,
  ...props
}: ChipProps) {
  const a11y =
    mode === 'pressed'
      ? { 'aria-pressed': selected }
      : mode === 'radio'
        ? { role: 'radio', 'aria-checked': selected }
        : {};
  return (
    <button
      type="button"
      className={[styles.chip, styles[size], selected && styles.selected, className]
        .filter(Boolean)
        .join(' ')}
      {...a11y}
      {...props}
    >
      {children}
    </button>
  );
}
