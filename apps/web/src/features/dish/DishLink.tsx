import { Link, type LinkProps } from 'react-router';
import { useOverlayLink } from '../../app/overlay';
import { useDishLinkPrefetch } from './openDish';

/**
 * A link to a dish that starts fetching the dish as soon as it's pointed at.
 * On desktop the dish opens as a modal over the current screen (SPEC §10).
 */
export function DishLink({ dishId, ...props }: Omit<LinkProps, 'to'> & { dishId: string }) {
  return (
    <Link
      to={`/dishes/${dishId}`}
      {...props}
      {...useOverlayLink()}
      {...useDishLinkPrefetch(dishId)}
    />
  );
}
