'use client';

import { createContext, useContext, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { AdminSidebar } from './AdminSidebar';

type AdminAuthContextValue = ReturnType<typeof useAuth>;

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminShell.');
  }
  return ctx;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (!isLoginPage && !auth.isLoading && !auth.isAuthenticated) {
      router.replace('/admin/login');
    }
  }, [isLoginPage, auth.isLoading, auth.isAuthenticated, router]);

  let content: React.ReactNode;

  if (isLoginPage) {
    content = children;
  } else if (auth.isLoading || !auth.isAuthenticated || !auth.token || !auth.user) {
    content = (
      <div className="flex min-h-screen items-center justify-center bg-ivory">
        <div className="space-y-3 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent" />
          <p className="text-xs uppercase tracking-[0.2em] text-stone-text">
            Verifying Admin Session...
          </p>
        </div>
      </div>
    );
  } else {
    content = (
      <div className="min-h-screen bg-ivory lg:flex">
        <AdminSidebar
          userName={auth.user.name}
          onLogout={() => {
            auth.logout();
            router.push('/admin/login');
          }}
        />
        <main className="min-w-0 flex-1 overflow-x-hidden p-6 sm:p-8 lg:ml-64 lg:p-10 print:ml-0">
          {children}
        </main>
      </div>
    );
  }

  return <AdminAuthContext.Provider value={auth}>{content}</AdminAuthContext.Provider>;
}
