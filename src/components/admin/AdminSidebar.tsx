'use client';

import {
  Building2,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { cn } from '@/lib/utils';

interface AdminSidebarProps {
  userName: string;
  onLogout: () => void;
}

const links = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/inquiries', label: 'Clients & Leads', icon: Users },
  { href: '/admin/invoices', label: 'Billing Ledger', icon: FileText },
  { href: '/admin/properties', label: 'Properties', icon: Building2 },
];

export function AdminSidebar({ userName, onLogout }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="print-hidden no-scrollbar flex w-full flex-col justify-between border-b border-stone-border bg-obsidian text-ivory lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:h-screen lg:w-64 lg:overflow-y-auto lg:border-b-0 lg:border-r">
      <div className="p-5">
        <div className="border-b border-white/10 pb-4">
          <BrandLogo
            variant="dark"
            size="sm"
            companyName="Aurelia CRM"
            subtitle={userName}
          />
        </div>

        <nav className="mt-5 flex gap-2 overflow-x-auto lg:flex-col lg:gap-1.5">
          {links.map((link) => {
            const Icon = link.icon;
            const active =
              link.href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'flex shrink-0 items-center gap-3 rounded-sm px-3.5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] transition-colors',
                  active
                    ? 'bg-gold text-obsidian'
                    : 'text-ivory/75 hover:bg-white/10 hover:text-ivory',
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-white/10 p-4 lg:flex-col lg:items-stretch">
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-sm border border-white/15 px-3 py-2 text-xs uppercase tracking-wider text-ivory/80 transition-colors hover:border-gold hover:text-gold-light"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          View Public Site
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center justify-center gap-2 rounded-sm px-3 py-2 text-xs uppercase tracking-wider text-red-300 transition-colors hover:bg-red-950/50 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
