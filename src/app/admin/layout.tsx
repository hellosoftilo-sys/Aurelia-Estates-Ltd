import type { Metadata } from 'next';
import { AdminShell } from '@/components/admin/AdminShell';
import { getMe } from '@/services/auth/getMe';

export const metadata: Metadata = {
  title: 'Admin Portal',
};

export const dynamic = 'force-dynamic';

export default async function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialUser = await getMe();
  return <AdminShell initialUser={initialUser}>{children}</AdminShell>;
}
