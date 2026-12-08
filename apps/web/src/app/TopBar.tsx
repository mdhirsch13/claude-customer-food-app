import { useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { useSelectedAddress } from '../lib/addresses';
import { useMediaQuery } from '../lib/hooks';
import { AddressSheet } from '../features/address/AddressSheet';
import { CartButton } from '../features/cart/CartButton';
import { SideMenu } from '../features/home/SideMenu';
import { TopBarSearch } from '../features/search/TopBarSearch';
import { IconButton } from '../ui/IconButton';
import { CaretDownIcon, MenuIcon } from '../ui/icons';
import styles from './TopBar.module.css';

/**
 * The persistent desktop top bar (SPEC §10, D11): menu, logo, address, inline
 * search, Orders and Cart. It shows from 1024px; narrower screens don't render
 * it at all (so its search loads nothing there) and keep each screen's own header.
 */
export function TopBar() {
  const desktop = useMediaQuery(DESKTOP);
  return desktop ? <Bar /> : null;
}

/** Matches the 1024px breakpoint in the CSS (SPEC §10). */
const DESKTOP = '(min-width: 1024px)';

function Bar() {
  const { address } = useSelectedAddress();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [addressOpen, setAddressOpen] = useState(false);
  const addressButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <header className={styles.bar}>
      <div className={styles.inner}>
        <IconButton label="Open menu" onClick={() => setMenuOpen(true)}>
          <MenuIcon />
        </IconButton>
        <Link to="/" className={styles.logo}>
          <img src="/favicon.svg" alt="" width={32} height={32} />
          <span>Food App</span>
          <span className="visually-hidden">, home</span>
        </Link>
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
        {/* The Search screen has its own field; one is enough there. */}
        {pathname === '/search' ? <div className={styles.spacer} /> : <TopBarSearch />}
        <NavLink to="/orders" className={styles.orders}>
          Orders
        </NavLink>
        <CartButton />
      </div>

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
