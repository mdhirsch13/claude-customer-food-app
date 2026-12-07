import { useRef, useState } from 'react';
import { ADDRESSES, useSelectedAddress, type AddressId } from '../../lib/addresses';
import { Dialog } from '../../ui/Dialog';
import { CaretDownIcon, MenuIcon } from '../../ui/icons';
import { IconButton } from '../../ui/IconButton';
import { CartButton } from '../catalog/CartButton';
import { SideMenu } from './SideMenu';
import { RadioGroup } from '../../ui/RadioGroup';
import styles from './HomeHeader.module.css';

export function HomeHeader() {
  const { address, select } = useSelectedAddress();
  const [menuOpen, setMenuOpen] = useState(false);
  const [addressOpen, setAddressOpen] = useState(false);
  const checkedAddressRef = useRef<HTMLButtonElement>(null);
  const addressButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <header className={styles.header}>
      <IconButton label="Open menu" onClick={() => setMenuOpen(true)}>
        <MenuIcon />
      </IconButton>
      <button
        ref={addressButtonRef}
        type="button"
        className={styles.address}
        onClick={() => setAddressOpen(true)}
      >
        <span className={styles.deliverTo}>Deliver to</span>
        <span className={styles.addressLabel}>
          {address.label} <CaretDownIcon size={16} />
        </span>
        <span className="visually-hidden">, change delivery address</span>
      </button>
      <CartButton />

      <SideMenu
        open={menuOpen}
        onOpenChange={setMenuOpen}
        addressLabel={address.label}
        onChangeAddress={() => {
          setMenuOpen(false);
          setAddressOpen(true);
        }}
      />

      <Dialog
        open={addressOpen}
        onOpenChange={setAddressOpen}
        title="Deliver to"
        variant="sheet"
        onOpenAutoFocus={(event) => {
          // Start on the current address, so the arrow keys work right away.
          event.preventDefault();
          checkedAddressRef.current?.focus();
        }}
        onCloseAutoFocus={(event) => {
          // Return to "Deliver to", also when the sheet was opened from the side menu.
          event.preventDefault();
          addressButtonRef.current?.focus();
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
                setAddressOpen(false);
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
    </header>
  );
}
