import { useEffect } from 'react';
import { authService } from '../services/auth.service';
import { useAuthStore } from '../stores/auth.store';

export function useAuthInit(): void {
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const setAuth = useAuthStore((s) => s.setAuth);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  useEffect(() => {
    if (isInitialized) return;
    let active = true;

    authService
      .refresh()
      .then((res) => {
        if (!active) return;
        const { accessToken, user } = res.data.data;
        setAuth(accessToken, user);
      })
      .catch(() => {
        if (!active) return;
        clearAuth();
      });

    return () => {
      active = false;
    };
  }, [isInitialized, setAuth, clearAuth]);
}
