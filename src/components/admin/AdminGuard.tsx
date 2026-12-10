'use client';

import type { AdminUser } from '@/types';
import { useAdminAuth } from './AdminShell';

interface AdminGuardProps {
  children: (ctx: {
    user: AdminUser;
    userName: string;
    userEmail: string;
  }) => React.ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const { user, isAuthenticated } = useAdminAuth();

  if (!isAuthenticated || !user) {
    return null;
  }

  return <>{children({ user, userName: user.name, userEmail: user.email })}</>;
}
