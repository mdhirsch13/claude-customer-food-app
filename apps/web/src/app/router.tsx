/** Route map (SPEC §4). Screens are URL-driven so Back, deep links and filters all work. */
import { createBrowserRouter } from 'react-router';
import { queryClient } from '../api/queryClient';
import { dishLoader } from '../features/dish/openDish';
import { HomeScreen } from '../features/home/HomeScreen';
import { AppShell } from './AppShell';
import { RouteError } from './RouteError';

/** Browse screens show the cart bar while the cart has items. */
const browse = { cartBar: true };

/*
 * Home is in the main bundle because most visits start there. Every other screen
 * is its own chunk, fetched the first time its route matches; the router waits
 * for it before switching screens, so there is no blank state in between.
 * prefetchScreens() fetches them all once the app is idle, so that wait is
 * usually zero.
 */
const screens = {
  search: () =>
    import('../features/search/SearchScreen').then((m) => ({ Component: m.SearchScreen })),
  results: () =>
    import('../features/results/ResultsScreen').then((m) => ({ Component: m.ResultsScreen })),
  categories: () =>
    import('../features/categories/CategoriesScreen').then((m) => ({
      Component: m.CategoriesScreen,
    })),
  restaurant: () =>
    import('../features/restaurant/RestaurantScreen').then((m) => ({
      Component: m.RestaurantScreen,
    })),
  dish: () => import('../features/dish/DishScreen').then((m) => ({ Component: m.DishScreen })),
  cart: () => import('../features/cart/CartScreen').then((m) => ({ Component: m.CartScreen })),
  orders: () =>
    import('../features/orders/OrdersScreen').then((m) => ({ Component: m.OrdersScreen })),
  orderStatus: () =>
    import('../features/orders/OrderStatusScreen').then((m) => ({
      Component: m.OrderStatusScreen,
    })),
  notFound: () =>
    import('../features/not-found/NotFoundScreen').then((m) => ({
      Component: m.NotFoundScreen,
    })),
};

export const routes = [
  {
    element: <AppShell />,
    // A deep link to a lazy screen waits a moment for its chunk on first load;
    // the page stays blank for that moment, as it did while the old single
    // bundle loaded.
    HydrateFallback: () => null,
    children: [
      {
        // A screen that fails to load (offline, or a chunk gone after a deploy)
        // shows RouteError in place of the screen, so the shell stays.
        ErrorBoundary: RouteError,
        children: [
          { path: '/', handle: browse, element: <HomeScreen /> },
          { path: '/search', handle: browse, lazy: screens.search },
          { path: '/results', handle: browse, lazy: screens.results },
          { path: '/categories', handle: browse, lazy: screens.categories },
          { path: '/restaurants/:restaurantId', handle: browse, lazy: screens.restaurant },
          {
            path: '/dishes/:dishId',
            // Waits briefly for the dish, so the page opens with its content (SPEC §11).
            loader: dishLoader(queryClient),
            lazy: screens.dish,
          },
          { path: '/cart', lazy: screens.cart },
          { path: '/orders', lazy: screens.orders },
          { path: '/orders/:orderId', lazy: screens.orderStatus },
          { path: '*', lazy: screens.notFound },
        ],
      },
    ],
  },
];

/**
 * Downloads every screen's chunk while the browser is idle, so a first tap
 * switches screens at once instead of waiting on the network, and screens
 * still open if the phone goes offline later. All together they are about
 * 20 KB compressed. A failure is ignored: the route fetches its chunk again
 * when it's needed, and RouteError handles it if that fails too.
 */
export function prefetchScreens() {
  const run = () => {
    for (const load of Object.values(screens)) load().catch(() => {});
  };
  // Safari has no requestIdleCallback.
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(run, { timeout: 3000 });
  } else {
    setTimeout(run, 1000);
  }
}

export const router = createBrowserRouter(routes);
