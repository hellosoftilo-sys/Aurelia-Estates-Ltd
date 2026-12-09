'use client';

import { Menu, Phone, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { cn } from '@/lib/utils';

interface NavbarProps {
  companyName: string;
  phone: string;
}

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/properties', label: 'Properties' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function Navbar({ companyName, phone }: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-stone-border bg-ivory/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group inline-flex items-center">
          <BrandLogo
            variant="light"
            size="md"
            companyName={companyName}
            subtitle="Architectural Residences"
          />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => {
            const isActive =
              link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'text-xs font-medium uppercase tracking-[0.16em] transition-colors',
                  isActive ? 'text-gold-dark' : 'text-obsidian/80 hover:text-obsidian',
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <a
            href={`tel:${phone.replace(/\s+/g, '')}`}
            className="inline-flex items-center gap-2 text-xs font-medium tracking-wider text-obsidian hover:text-gold-dark"
          >
            <Phone className="h-3.5 w-3.5 text-gold-dark" />
            {phone}
          </a>
          <Link
            href="/admin"
            className="rounded-sm border border-stone-border px-3.5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-obsidian transition-colors hover:border-obsidian hover:bg-obsidian hover:text-ivory"
          >
            Admin
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="rounded-sm border border-stone-border p-2 text-obsidian md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-stone-border bg-ivory px-4 py-5 md:hidden">
          <nav className="flex flex-col space-y-4">
            {navLinks.map((link) => {
              const isActive =
                link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'text-sm font-medium uppercase tracking-[0.14em]',
                    isActive ? 'text-gold-dark' : 'text-obsidian',
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="pt-2 text-sm font-medium uppercase tracking-[0.14em] text-stone-text"
            >
              Admin Dashboard
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
