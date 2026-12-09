import { PublicShell } from '@/components/shared/PublicShell';
import { getCompanyInfo } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const company = await getCompanyInfo();
  return <PublicShell company={company}>{children}</PublicShell>;
}
