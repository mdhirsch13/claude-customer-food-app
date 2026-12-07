/**
 * Accessible dialog built on Radix: focus trap, Escape to close, scroll lock
 * and focus returned to the trigger (SPEC §9). Three presentations:
 * - 'center': card in the middle (Filters, as in the mock)
 * - 'sheet':  slides up from the bottom on phones, centered on wider screens
 * - 'drawer': slides in from the left (side menu)
 */
import * as RadixDialog from '@radix-ui/react-dialog';
import type { ReactNode } from 'react';
import { CloseIcon } from './icons';
import { IconButton } from './IconButton';
import styles from './Dialog.module.css';

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** Visually hide the title (it's still announced). */
  hideTitle?: boolean;
  description?: string;
  variant?: 'center' | 'sheet' | 'drawer';
  footer?: ReactNode;
  /** Where focus goes on open; by default, the first focusable element (Close). */
  onOpenAutoFocus?: (event: Event) => void;
  children: ReactNode;
}

export function Dialog({
  open,
  onOpenChange,
  title,
  hideTitle,
  description,
  variant = 'center',
  footer,
  onOpenAutoFocus,
  children,
}: DialogProps) {
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className={styles.overlay} />
        <RadixDialog.Content
          className={[styles.content, styles[variant]].join(' ')}
          onOpenAutoFocus={onOpenAutoFocus}
          // Radix warns unless a description exists or this is explicitly undefined.
          {...(description ? {} : { 'aria-describedby': undefined })}
        >
          <div className={styles.header}>
            <RadixDialog.Title className={hideTitle ? 'visually-hidden' : styles.title}>
              {title}
            </RadixDialog.Title>
            <RadixDialog.Close asChild>
              <IconButton label="Close" className={styles.close}>
                <CloseIcon />
              </IconButton>
            </RadixDialog.Close>
          </div>
          {description ? (
            <RadixDialog.Description className="visually-hidden">
              {description}
            </RadixDialog.Description>
          ) : null}
          <div className={styles.body}>{children}</div>
          {footer ? <div className={styles.footer}>{footer}</div> : null}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
