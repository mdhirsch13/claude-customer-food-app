import { useOverlayLink } from '../../app/overlay';
import { BagIcon } from '../../ui/icons';
import { IconLink } from '../../ui/IconButton';
import { itemCount } from './cart';
import { useCart } from './useCart';

/** Header cart button, with a badge for the number of items. */
export function CartButton({ className }: { className?: string }) {
  const { cart } = useCart();
  const count = itemCount(cart);
  return (
    <IconLink
      to="/cart"
      {...useOverlayLink()}
      variant="dark"
      label={count ? `Cart, ${count} ${count === 1 ? 'item' : 'items'}` : 'Cart, empty'}
      badge={count}
      className={className}
    >
      <BagIcon />
    </IconLink>
  );
}
