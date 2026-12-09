import { Award, Mail, MapPin, Phone } from 'lucide-react';
import Link from 'next/link';
import { BrandLogo } from '@/components/shared/BrandLogo';
import type { CompanyInfo } from '@/types';

interface FooterProps {
  company: CompanyInfo;
}

export function Footer({ company }: FooterProps) {
  return (
    <footer className="border-t border-stone-border bg-obsidian text-ivory">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="space-y-4">
          <BrandLogo
            variant="dark"
            size="sm"
            companyName={company.companyName}
            subtitle="Est. 2008 • Dhaka"
          />
          <p className="text-sm leading-relaxed text-ivory/70">{company.tagline}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {company.rehabMembershipNo ? (
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-gold/30 bg-white/5 px-2.5 py-1 text-[11px] uppercase tracking-wider text-gold-light">
                <Award className="h-3 w-3" />
                {company.rehabMembershipNo}
              </span>
            ) : null}
            {company.rajukEnlistmentNo ? (
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] uppercase tracking-wider text-ivory/80">
                RAJUK Enlisted
              </span>
            ) : null}
          </div>
        </div>

        <div>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
            Explore
          </h4>
          <ul className="space-y-2.5 text-sm text-ivory/75">
            <li>
              <Link href="/properties" className="hover:text-gold-light transition-colors">
                All Projects
              </Link>
            </li>
            <li>
              <Link
                href="/properties?status=ONGOING"
                className="hover:text-gold-light transition-colors"
              >
                Ongoing Developments
              </Link>
            </li>
            <li>
              <Link
                href="/properties?status=UPCOMING"
                className="hover:text-gold-light transition-colors"
              >
                Upcoming Launches
              </Link>
            </li>
            <li>
              <Link
                href="/properties?status=COMPLETED"
                className="hover:text-gold-light transition-colors"
              >
                Completed Landmarks
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
            Company
          </h4>
          <ul className="space-y-2.5 text-sm text-ivory/75">
            <li>
              <Link href="/about" className="hover:text-gold-light transition-colors">
                About & Credentials
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-gold-light transition-colors">
                Book a Private Viewing
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-gold-light transition-colors">
                Management Portal
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
            Corporate Office
          </h4>
          <ul className="space-y-3 text-sm text-ivory/75">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" />
              <span>{company.officeAddress}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-gold-light" />
              <a
                href={`tel:${company.phone.replace(/\s+/g, '')}`}
                className="hover:text-gold-light"
              >
                {company.phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-gold-light" />
              <a href={`mailto:${company.email}`} className="hover:text-gold-light">
                {company.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-ivory/55 sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} {company.companyName}. All rights reserved.
          </p>
          <p>{company.officeHours}</p>
        </div>
      </div>
    </footer>
  );
}
