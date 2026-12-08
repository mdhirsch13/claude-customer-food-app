/**
 * Accessible dialog built on Radix: focus trap, Escape to close, scroll lock
 * and focus returned to the trigger (SPEC §9). Three presentations:
 * - 'center': a card in the middle (Filters, as in the mock)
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
  /** Read out with the title when the dialog opens. */
  description?: ReactNode;
  /** A confirm that interrupts the customer (role="alertdialog"), e.g. before clearing the cart. */
  alert?: boolean;
  variant: 'center' | 'sheet' | 'drawer';
  /** Where focus goes on open; by default, the first focusable element (Close). */
  onOpenAutoFocus?: (event: Event) => void;
  /** Where focus goes on close; by default, the element that opened the dialog. */
  onCloseAutoFocus?: (event: Event) => void;
  children: ReactNode;
}

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  alert = false,
  variant,
  onOpenAutoFocus,
  onCloseAutoFocus,
  children,
}: DialogProps) {
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className={styles.overlay} />
        <RadixDialog.Content
          className={[styles.content, styles[variant]].join(' ')}
          onOpenAutoFocus={onOpenAutoFocus}
          onCloseAutoFocus={onCloseAutoFocus}
          role={alert ? 'alertdialog' : 'dialog'}
          // Radix warns unless a description exists or this is explicitly undefined.
          {...(description ? {} : { 'aria-describedby': undefined })}
        >
          <div className={styles.header}>
            <RadixDialog.Title className={styles.title}>{title}</RadixDialog.Title>
            <RadixDialog.Close asChild>
              <IconButton label="Close" className={styles.close}>
                <CloseIcon />
              </IconButton>
            </RadixDialog.Close>
          </div>
          <div className={styles.body}>
            {description ? (
              <RadixDialog.Description className={styles.description}>
                {description}
              </RadixDialog.Description>
            ) : null}
            {children}
          </div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
