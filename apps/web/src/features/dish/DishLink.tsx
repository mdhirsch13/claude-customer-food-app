import { Link, type LinkProps } from 'react-router';
import { useDishLinkPrefetch } from './openDish';

/** A link to a dish's page that starts fetching the dish as soon as it's pointed at. */
export function DishLink({ dishId, ...props }: Omit<LinkProps, 'to'> & { dishId: string }) {
  return <Link to={`/dishes/${dishId}`} {...props} {...useDishLinkPrefetch(dishId)} />;
}
