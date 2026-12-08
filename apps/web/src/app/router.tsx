/** Route map (SPEC §4). Screens are URL-driven so Back, deep links and filters all work. */
import { createBrowserRouter } from 'react-router';
import { CartScreen } from '../features/cart/CartScreen';
import { CategoriesScreen } from '../features/categories/CategoriesScreen';
import { DishScreen } from '../features/dish/DishScreen';
import { HomeScreen } from '../features/home/HomeScreen';
import { NotFoundScreen } from '../features/not-found/NotFoundScreen';
import { RestaurantScreen } from '../features/restaurant/RestaurantScreen';
import { ResultsScreen } from '../features/results/ResultsScreen';
import { SearchScreen } from '../features/search/SearchScreen';
import { AppShell } from './AppShell';

export const routes = [
  {
    element: <AppShell />,
    children: [
      { path: '/', element: <HomeScreen /> },
      { path: '/search', element: <SearchScreen /> },
      { path: '/results', element: <ResultsScreen /> },
      { path: '/categories', element: <CategoriesScreen /> },
      { path: '/restaurants/:restaurantId', element: <RestaurantScreen /> },
      { path: '/dishes/:dishId', element: <DishScreen /> },
      { path: '/cart', element: <CartScreen /> },
      { path: '*', element: <NotFoundScreen /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
