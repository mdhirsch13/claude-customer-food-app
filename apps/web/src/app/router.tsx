/** Route map (SPEC §4). Screens are URL-driven so Back, deep links and filters all work. */
import { createBrowserRouter } from 'react-router';
import { CartScreen } from '../features/cart/CartScreen';
import { CategoriesScreen } from '../features/categories/CategoriesScreen';
import { DishScreen } from '../features/dish/DishScreen';
import { HomeScreen } from '../features/home/HomeScreen';
import { NotFoundScreen } from '../features/not-found/NotFoundScreen';
import { OrdersScreen } from '../features/orders/OrdersScreen';
import { OrderStatusScreen } from '../features/orders/OrderStatusScreen';
import { RestaurantScreen } from '../features/restaurant/RestaurantScreen';
import { ResultsScreen } from '../features/results/ResultsScreen';
import { SearchScreen } from '../features/search/SearchScreen';
import { AppShell } from './AppShell';

/** Browse screens show the cart bar while the cart has items. */
const browse = { cartBar: true };

export const routes = [
  {
    element: <AppShell />,
    children: [
      { path: '/', handle: browse, element: <HomeScreen /> },
      { path: '/search', handle: browse, element: <SearchScreen /> },
      { path: '/results', handle: browse, element: <ResultsScreen /> },
      { path: '/categories', handle: browse, element: <CategoriesScreen /> },
      { path: '/restaurants/:restaurantId', handle: browse, element: <RestaurantScreen /> },
      { path: '/dishes/:dishId', element: <DishScreen /> },
      { path: '/cart', element: <CartScreen /> },
      { path: '/orders', element: <OrdersScreen /> },
      { path: '/orders/:orderId', element: <OrderStatusScreen /> },
      { path: '*', element: <NotFoundScreen /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
