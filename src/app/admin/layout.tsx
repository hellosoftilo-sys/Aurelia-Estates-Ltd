import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Portal',
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
