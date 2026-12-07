/** Route map (SPEC §4). Screens are URL-driven so Back, deep links and filters all work. */
import { createBrowserRouter } from 'react-router';
import { CartScreen } from '../features/cart/CartScreen';
import { HomeScreen } from '../features/home/HomeScreen';
import { NotFoundScreen } from '../features/not-found/NotFoundScreen';
import { ResultsScreen } from '../features/results/ResultsScreen';
import { AppShell } from './AppShell';

export const routes = [
  {
    element: <AppShell />,
    children: [
      { path: '/', element: <HomeScreen /> },
      { path: '/results', element: <ResultsScreen /> },
      { path: '/cart', element: <CartScreen /> },
      { path: '*', element: <NotFoundScreen /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
