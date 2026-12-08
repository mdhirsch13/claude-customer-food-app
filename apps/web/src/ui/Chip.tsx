import type { ButtonHTMLAttributes, ReactNode } from 'react';
import styles from './Chip.module.css';

interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  selected?: boolean;
  /**
   * How selection is announced: 'pressed' for independent toggles (aria-pressed),
   * 'radio' when the chip is one choice of a RadioGroup (role="radio" and aria-checked).
   */
  mode?: 'pressed' | 'radio';
  children: ReactNode;
}

/** The chip look, for an element that isn't a Chip button (such as a link). */
export function chipClassName(selected: boolean, className?: string): string {
  return [styles.chip, selected && styles.selected, className].filter(Boolean).join(' ');
}

/** A pill-shaped toggle, used for filter options. */
export function Chip({
  selected = false,
  mode = 'pressed',
  className,
  children,
  ...props
}: ChipProps) {
  const a11y =
    mode === 'pressed' ? { 'aria-pressed': selected } : { role: 'radio', 'aria-checked': selected };
  return (
    <button type="button" className={chipClassName(selected, className)} {...a11y} {...props}>
      {children}
    </button>
  );
}
