/** Route map (SPEC §4). Screens are URL-driven so Back, deep links and filters all work. */
import { createBrowserRouter } from 'react-router';
import { HomeScreen } from '../features/home/HomeScreen';
import { AppShell } from './AppShell';

export const routes = [
  {
    element: <AppShell />,
    children: [{ path: '/', element: <HomeScreen /> }],
  },
];

export const router = createBrowserRouter(routes);
