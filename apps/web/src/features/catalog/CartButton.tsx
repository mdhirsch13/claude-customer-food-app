import { BagIcon } from '../../ui/icons';
import { IconLink } from '../../ui/IconButton';

/** Header cart button. The count is wired to the real cart in M3. */
export function CartButton() {
  const count = 0;
  return (
    <IconLink
      to="/cart"
      variant="dark"
      label={count ? `Cart, ${count} items` : 'Cart, empty'}
      badge={count}
    >
      <BagIcon />
    </IconLink>
  );
}
