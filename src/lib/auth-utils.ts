import type { AdminRole } from '@/types/auth';

export function getDefaultDashboard(role?: AdminRole): string {
  switch (role) {
    case 'SUPER_ADMIN':
    case 'ADMIN':
    default:
      return '/admin';
  }
}
