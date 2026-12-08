/** Route map (SPEC §4). Screens are URL-driven so Back, deep links and filters all work. */
import { createBrowserRouter } from 'react-router';
import { HomeScreen } from '../features/home/HomeScreen';
import { AppShell } from './AppShell';
import { RouteError } from './RouteError';

/** Browse screens show the cart bar while the cart has items. */
const browse = { cartBar: true };

/*
 * Home is in the main bundle because most visits start there. Every other screen
 * is its own chunk, fetched the first time its route matches; the router waits
 * for it before switching screens, so there is no blank state in between.
 */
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
          {
            path: '/search',
            handle: browse,
            lazy: () =>
              import('../features/search/SearchScreen').then((m) => ({
                Component: m.SearchScreen,
              })),
          },
          {
            path: '/results',
            handle: browse,
            lazy: () =>
              import('../features/results/ResultsScreen').then((m) => ({
                Component: m.ResultsScreen,
              })),
          },
          {
            path: '/categories',
            handle: browse,
            lazy: () =>
              import('../features/categories/CategoriesScreen').then((m) => ({
                Component: m.CategoriesScreen,
              })),
          },
          {
            path: '/restaurants/:restaurantId',
            handle: browse,
            lazy: () =>
              import('../features/restaurant/RestaurantScreen').then((m) => ({
                Component: m.RestaurantScreen,
              })),
          },
          {
            path: '/dishes/:dishId',
            lazy: () =>
              import('../features/dish/DishScreen').then((m) => ({ Component: m.DishScreen })),
          },
          {
            path: '/cart',
            lazy: () =>
              import('../features/cart/CartScreen').then((m) => ({ Component: m.CartScreen })),
          },
          {
            path: '/orders',
            lazy: () =>
              import('../features/orders/OrdersScreen').then((m) => ({
                Component: m.OrdersScreen,
              })),
          },
          {
            path: '/orders/:orderId',
            lazy: () =>
              import('../features/orders/OrderStatusScreen').then((m) => ({
                Component: m.OrderStatusScreen,
              })),
          },
          {
            path: '*',
            lazy: () =>
              import('../features/not-found/NotFoundScreen').then((m) => ({
                Component: m.NotFoundScreen,
              })),
          },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
