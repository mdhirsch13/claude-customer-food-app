import { useRef, type ReactNode } from 'react';
import { Button } from './Button';
import { Dialog } from './Dialog';
import styles from './ConfirmDialog.module.css';

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  /** The safe choice: the filled button, focused on open, so Enter can't do harm. */
  keepLabel: string;
  /** The choice that changes something, e.g. clears the cart. */
  confirmLabel: string;
  onConfirm: () => void;
}

/**
 * Asks before something that can't be undone, such as replacing the cart
 * (D1). The two buttons are the same size; the safe one is the primary and
 * has focus (D12), so the button that clears the cart is never the loudest.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  keepLabel,
  confirmLabel,
  onConfirm,
}: ConfirmDialogProps) {
  const keepButtonRef = useRef<HTMLButtonElement>(null);
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      alert
      variant="center"
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        keepButtonRef.current?.focus();
      }}
    >
      <div className={styles.actions}>
        <Button ref={keepButtonRef} size="regular" block onClick={() => onOpenChange(false)}>
          {keepLabel}
        </Button>
        <Button variant="secondary" size="regular" block onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
