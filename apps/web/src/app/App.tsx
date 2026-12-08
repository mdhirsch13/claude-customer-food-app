import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';
import { RouterProvider } from 'react-router';
import { queryClient } from '../api/queryClient';
import { useDemoOffline } from '../features/demo/useDemoOffline';
import { prefetchScreens, router } from './router';

export function App() {
  useDemoOffline();
  // After the first screen has rendered, so it never competes with it.
  useEffect(prefetchScreens, []);
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
