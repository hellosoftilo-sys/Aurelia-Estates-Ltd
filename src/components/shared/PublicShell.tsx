import type { CompanyInfo } from '@/types';
import { FloatingWhatsApp } from './FloatingWhatsApp';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

interface PublicShellProps {
  company: CompanyInfo;
  children: React.ReactNode;
}

export function PublicShell({ company, children }: PublicShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <Navbar companyName={company.companyName} phone={company.phone} />
      <main className="flex-1">{children}</main>
      <Footer company={company} />
      <FloatingWhatsApp
        phone={company.phone}
        whatsappNumber={company.whatsappNumber}
        companyName={company.companyName}
      />
    </div>
  );
}
