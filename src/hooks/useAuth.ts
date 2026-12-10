'use client';

import { useCallback, useEffect, useState } from 'react';
import { broadcastAuthSync } from '@/lib/auth-broadcast';
import { getAdminMe, logoutAdmin } from '@/services/auth/auth.service';
import type { AdminUser } from '@/types';

export function useAuth() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(async () => {
    await logoutAdmin().catch(() => null);
    setUser(null);
    broadcastAuthSync({ type: 'SIGNED_OUT' });
  }, []);

  const setSession = useCallback((newUser: AdminUser) => {
    setUser(newUser);
  }, []);

  useEffect(() => {
    let active = true;
    getAdminMe()
      .then((profile) => {
        if (active) setUser(profile);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return {
    user,
    isLoading,
    isAuthenticated: Boolean(user),
    setSession,
    logout,
  };
}
