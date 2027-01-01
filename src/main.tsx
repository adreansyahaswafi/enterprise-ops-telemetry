import { QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { createQueryClient } from '@/app/providers/queryClient';
import { syncTheme } from '@/app/providers/syncTheme';
import { routes } from '@/app/router/routes';
import './index.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

// Before the first render, so a dark theme does not flash light.
syncTheme();

const queryClient = createQueryClient();
const router = createBrowserRouter(routes);

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
