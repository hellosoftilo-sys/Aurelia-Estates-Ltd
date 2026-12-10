'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  AUTH_SYNC_CHANNEL,
  AUTH_SYNC_STORAGE_KEY,
  type AuthSyncEvent,
  broadcastAuthSync,
} from '@/lib/auth-broadcast';
import { logoutAdmin } from '@/services/auth/auth.service';
import type { AdminUser } from '@/types';
import { AdminSidebar } from './AdminSidebar';

export interface AdminAuthContextValue {
  user: AdminUser | null;
  isAuthenticated: boolean;
  setSession: (nextUser: AdminUser) => void;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminShell.');
  }
  return ctx;
}

export function AdminShell({
  initialUser,
  children,
}: {
  initialUser: AdminUser | null;
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<AdminUser | null>(initialUser);
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  const setSession = useCallback((nextUser: AdminUser) => {
    setUser(nextUser);
  }, []);

  const logout = useCallback(async () => {
    await logoutAdmin().catch(() => null);
    setUser(null);
    broadcastAuthSync({ type: 'SIGNED_OUT' });
    router.replace('/admin/login');
    router.refresh();
  }, [router]);

  useEffect(() => {
    const handleEvent = (payload: AuthSyncEvent | null) => {
      if (payload?.type === 'SIGNED_OUT') {
        setUser(null);
        if (!isLoginPage) {
          router.replace('/admin/login');
        }
      }
    };

    let ch: BroadcastChannel | null = null;
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        ch = new BroadcastChannel(AUTH_SYNC_CHANNEL);
        ch.onmessage = (e) => handleEvent(e.data as AuthSyncEvent);
      }
    } catch {
      // Ignore BroadcastChannel restriction
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === AUTH_SYNC_STORAGE_KEY && e.newValue) {
        try {
          handleEvent(JSON.parse(e.newValue) as AuthSyncEvent);
        } catch {
          // Ignore malformed payload
        }
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      window.removeEventListener('storage', onStorage);
      ch?.close();
    };
  }, [isLoginPage, router]);

  useEffect(() => {
    if (!isLoginPage && !user) {
      router.replace('/admin/login');
    }
  }, [isLoginPage, user, router]);

  const contextValue: AdminAuthContextValue = {
    user,
    isAuthenticated: Boolean(user),
    setSession,
    logout,
  };

  let content: React.ReactNode;

  if (isLoginPage) {
    content = children;
  } else if (!user) {
    content = (
      <div className="flex min-h-screen items-center justify-center bg-ivory">
        <div className="space-y-3 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent" />
          <p className="text-xs uppercase tracking-[0.2em] text-stone-text">
            Redirecting to Sign In...
          </p>
        </div>
      </div>
    );
  } else {
    content = (
      <div className="min-h-screen bg-ivory lg:flex">
        <AdminSidebar userName={user.name} onLogout={logout} />
        <main className="min-w-0 flex-1 overflow-x-hidden p-6 sm:p-8 lg:ml-64 lg:p-10 print:ml-0">
          {children}
        </main>
      </div>
    );
  }

  return (
    <AdminAuthContext.Provider value={contextValue}>
      {content}
    </AdminAuthContext.Provider>
  );
}
