'use client';

import { useCallback, useEffect, useState } from 'react';
import { getAdminMe } from '@/lib/api';
import type { AdminUser } from '@/types';

const TOKEN_STORAGE_KEY = 'aurelia_admin_token';

export function useAuth() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
    setToken(null);
    setUser(null);
  }, []);

  const setSession = useCallback((newToken: string, newUser: AdminUser) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    }
    setToken(newToken);
    setUser(newUser);
  }, []);

  useEffect(() => {
    let active = true;

    async function verifySession() {
      const storedToken =
        typeof window !== 'undefined' ? localStorage.getItem(TOKEN_STORAGE_KEY) : null;

      if (!storedToken) {
        if (active) setIsLoading(false);
        return;
      }

      try {
        const profile = await getAdminMe(storedToken);
        if (active) {
          setToken(storedToken);
          setUser(profile);
        }
      } catch {
        if (active) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    verifySession();
    return () => {
      active = false;
    };
  }, []);

  return { token, user, isLoading, isAuthenticated: Boolean(token && user), setSession, logout };
}
