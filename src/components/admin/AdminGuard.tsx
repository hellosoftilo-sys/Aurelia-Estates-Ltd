'use client';

import { useAdminAuth } from './AdminShell';

interface AdminGuardProps {
  children: (ctx: { token: string; userName: string; userEmail: string }) => React.ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const { token, user, isAuthenticated } = useAdminAuth();

  if (!isAuthenticated || !token || !user) {
    return null;
  }

  return <>{children({ token, userName: user.name, userEmail: user.email })}</>;
}
