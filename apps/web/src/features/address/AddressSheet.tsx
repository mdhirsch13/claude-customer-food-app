import { useRef, type RefObject } from 'react';
import { ADDRESSES, useSelectedAddress, type AddressId } from '../../lib/addresses';
import { Dialog } from '../../ui/Dialog';
import { RadioGroup } from '../../ui/RadioGroup';
import styles from './AddressSheet.module.css';

/**
 * Picks the delivery address from the demo list (SPEC §1). Opens on the
 * current address, so the arrow keys work right away, and closes on a tap.
 */
export function AddressSheet({
  open,
  onOpenChange,
  returnFocusRef,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Where focus goes on close, e.g. the button that shows the address. */
  returnFocusRef: RefObject<HTMLElement | null>;
}) {
  const { address, select } = useSelectedAddress();
  const checkedAddressRef = useRef<HTMLButtonElement>(null);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Deliver to"
      variant="sheet"
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        checkedAddressRef.current?.focus();
      }}
      onCloseAutoFocus={(event) => {
        // Also right when the sheet was opened from somewhere else, such as the side menu.
        event.preventDefault();
        returnFocusRef.current?.focus();
      }}
    >
      <RadioGroup
        aria-label="Delivery address"
        className={styles.addressList}
        onValueChange={(id) => select(id as AddressId)}
      >
        {ADDRESSES.map((a) => (
          <button
            key={a.id}
            ref={a.id === address.id ? checkedAddressRef : undefined}
            type="button"
            role="radio"
            aria-checked={a.id === address.id}
            data-value={a.id}
            className={styles.addressOption}
            onClick={() => {
              select(a.id);
              onOpenChange(false);
            }}
          >
            <span className={styles.radio} aria-hidden="true" />
            <span>
              <strong>{a.label}</strong>
              <span className={styles.addressDetail}>{a.detail}</span>
            </span>
          </button>
        ))}
      </RadioGroup>
    </Dialog>
  );
}
