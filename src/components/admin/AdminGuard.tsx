'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { AdminSidebar } from './AdminSidebar';

interface AdminGuardProps {
  children: (ctx: { token: string; userName: string; userEmail: string }) => React.ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const router = useRouter();
  const { token, user, isLoading, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/admin/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !isAuthenticated || !token || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory">
        <div className="space-y-3 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent" />
          <p className="text-xs uppercase tracking-[0.2em] text-stone-text">
            Verifying Admin Session...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory lg:flex">
      <AdminSidebar
        userName={user.name}
        onLogout={() => {
          logout();
          router.push('/admin/login');
        }}
      />
      <main className="flex-1 p-6 sm:p-8 lg:p-10">{children({ token, userName: user.name, userEmail: user.email })}</main>
    </div>
  );
}
