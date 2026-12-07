import { useState } from 'react';
import { ADDRESSES, useSelectedAddress } from '../../lib/addresses';
import { Dialog } from '../../ui/Dialog';
import { CaretDownIcon, MenuIcon } from '../../ui/icons';
import { IconButton } from '../../ui/IconButton';
import { CartButton } from '../catalog/CartButton';
import { SideMenu } from './SideMenu';
import styles from './HomeHeader.module.css';
import { RadioGroup } from '../../ui/RadioGroup';

export function HomeHeader() {
  const { address, select } = useSelectedAddress();
  const [menuOpen, setMenuOpen] = useState(false);
  const [addressOpen, setAddressOpen] = useState(false);

  return (
    <header className={styles.header}>
      <IconButton label="Open menu" onClick={() => setMenuOpen(true)}>
        <MenuIcon />
      </IconButton>
      <button type="button" className={styles.address} onClick={() => setAddressOpen(true)}>
        <span className={styles.deliverTo}>Deliver to</span>
        <span className={styles.addressLabel}>
          {address.label} <CaretDownIcon size={16} />
        </span>
        <span className="visually-hidden">, change delivery address</span>
      </button>
      <CartButton />

      <SideMenu open={menuOpen} onOpenChange={setMenuOpen} />

      <Dialog open={addressOpen} onOpenChange={setAddressOpen} title="Deliver to" variant="sheet">
        <RadioGroup aria-label="Delivery address" className={styles.addressList}>
          {ADDRESSES.map((a) => (
            <button
              key={a.id}
              type="button"
              role="radio"
              aria-checked={a.id === address.id}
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
