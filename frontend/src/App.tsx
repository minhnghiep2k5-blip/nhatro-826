import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router';
import { Toaster } from 'sonner';
import { useAuthInit } from '@/features/auth';
import { router } from '@/routes';
import { queryClient } from '@/shared/lib/queryClient';

function AppShell() {
  useAuthInit();
  return <RouterProvider router={router} />;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppShell />
      <Toaster position="top-right" richColors />
    </QueryClientProvider>
  );
}

export default App;
