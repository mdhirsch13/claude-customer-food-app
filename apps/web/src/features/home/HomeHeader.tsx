import { useRef, useState } from 'react';
import { useSelectedAddress } from '../../lib/addresses';
import { AddressSheet } from '../address/AddressSheet';
import { CaretDownIcon, MenuIcon } from '../../ui/icons';
import { IconButton } from '../../ui/IconButton';
import { CartButton } from '../cart/CartButton';
import { SideMenu } from './SideMenu';
import styles from './HomeHeader.module.css';

export function HomeHeader() {
  const { address } = useSelectedAddress();
  const [menuOpen, setMenuOpen] = useState(false);
  const [addressOpen, setAddressOpen] = useState(false);
  const addressButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <header className={`${styles.header} phone-only`}>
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

      <AddressSheet
        open={addressOpen}
        onOpenChange={setAddressOpen}
        returnFocusRef={addressButtonRef}
      />
    </header>
  );
}
