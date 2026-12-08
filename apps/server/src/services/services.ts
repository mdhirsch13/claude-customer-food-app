import type { CatalogRepository } from '../db/repositories/catalogRepository';
import type { OrdersRepository } from '../db/repositories/ordersRepository';
import { createCartService } from './cartService';
import { createCatalogService } from './catalogService';
import { createOrderService } from './orderService';
import type { PhotoUrl } from './rows';

/** Every service, built over one view of the catalog. */
export function createServices(deps: {
  catalog: CatalogRepository;
  orders: OrdersRepository;
  photoUrl: PhotoUrl;
  now: () => Date;
}) {
  const cart = createCartService(deps.catalog, deps.photoUrl);
  return {
    catalog: createCatalogService(deps.catalog, deps.photoUrl),
    cart,
    orders: createOrderService({ ...deps, cart }),
  };
}

export type Services = ReturnType<typeof createServices>;
