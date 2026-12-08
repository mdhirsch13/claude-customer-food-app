import { QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { RouterProvider } from 'react-router';
import { createQueryClient } from '../api/queryClient';
import { useDemoOffline } from '../features/demo/useDemoOffline';
import { router } from './router';

export function App() {
  const [queryClient] = useState(createQueryClient);
  useDemoOffline();
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
