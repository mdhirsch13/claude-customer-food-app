import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { RouterProvider } from 'react-router';
import { createQueryClient } from '../api/queryClient';
import { useDemoOffline } from '../features/demo/useDemoOffline';
import { prefetchScreens, router } from './router';

export function App() {
  const [queryClient] = useState(createQueryClient);
  useDemoOffline();
  // After the first screen has rendered, so it never competes with it.
  useEffect(prefetchScreens, []);
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
