import { ArrowRight, Award, Building2, CheckCircle2, ShieldCheck, Users } from 'lucide-react';
import Link from 'next/link';
import { HeroQuickFilter } from '@/components/property/HeroQuickFilter';
import { PropertyCard } from '@/components/property/PropertyCard';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { Button } from '@/components/ui/Button';
import { getCompanyInfo } from '@/services/company/company.service';
import {
  getFeaturedProperties,
  getPropertyLocations,
} from '@/services/properties/properties.service';

export const revalidate = 60;

export default async function HomePage() {
  const [company, featured, locations] = await Promise.all([
    getCompanyInfo(),
    getFeaturedProperties(),
    getPropertyLocations(),
  ]);

  const stats = [
    { icon: Building2, value: `${company.completedProjects}+`, label: 'Completed Landmarks' },
    { icon: Award, value: `${company.yearsOfExperience} Yrs`, label: 'Engineering Legacy' },
    { icon: ShieldCheck, value: `${company.ongoingProjects}`, label: 'Active Developments' },
    { icon: Users, value: `${company.happyFamilies.toLocaleString('en-US')}+`, label: 'Resident Families' },
  ];

  const categories = [
    {
      title: 'Ongoing Projects',
      subtitle: 'Residences currently under precision structural execution.',
      href: '/properties?status=ONGOING',
      tag: 'In Construction',
    },
    {
      title: 'Upcoming Launches',
      subtitle: 'Pre-launch architectural allocations in prime neighbourhoods.',
      href: '/properties?status=UPCOMING',
      tag: 'Pre-Launch',
    },
    {
      title: 'Completed Landmarks',
      subtitle: 'Ready-to-occupy sanctuaries with full RAJUK clearance.',
      href: '/properties?status=COMPLETED',
      tag: 'Ready Handover',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-obsidian text-ivory">
        <div className="absolute inset-0">
          <img
            src="/images/hero-luxury.jpg"
            alt="Aurelia Estates Luxury Architecture"
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/65 to-obsidian/35" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-20 sm:px-6 lg:px-8 lg:pb-24 lg:pt-28">
          <div className="max-w-3xl space-y-6">
            <p className="inline-flex items-center gap-2 border border-gold/40 bg-obsidian/70 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.24em] text-gold-light">
              REHAB & RAJUK Enlisted Developer
            </p>
            <h1 className="font-editorial text-4xl font-normal leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
              {company.tagline}
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-ivory/80 sm:text-lg">
              {company.aboutSummary}
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link href="/properties">
                <Button variant="secondary" size="lg">
                  Explore Portfolio
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-ivory/35 text-ivory hover:border-gold hover:bg-white/10"
                >
                  Schedule a Viewing
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-14">
            <HeroQuickFilter locations={locations} />
          </div>
        </div>
      </section>

      {/* Featured Portfolio */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Curated Selection"
          title="Featured Residences & Landmarks"
          subtitle="Handpicked signature developments across Dhaka’s most prestigious residential and corporate avenues."
          actionHref="/properties"
          actionLabel="View All Properties"
        />

        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {featured.slice(0, 6).map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      </section>

      {/* Portfolio Stages */}
      <section className="border-y border-stone-border bg-ivory-muted/70">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.title}
                href={cat.href}
                className="group rounded-sm border border-stone-border bg-white p-8 transition-all hover:border-gold hover:shadow-lg"
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-dark">
                  {cat.tag}
                </span>
                <h3 className="mt-3 font-editorial text-2xl text-obsidian group-hover:text-gold-dark">
                  {cat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-text">{cat.subtitle}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-obsidian">
                  Browse Category
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & Stats */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <SectionHeader
              eyebrow="Heritage & Trust"
              title="Engineered for Generational Value"
              subtitle={company.mission ?? undefined}
            />
            <ul className="space-y-3 text-sm text-obsidian/85">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-dark" />
                REHAB Member: {company.rehabMembershipNo}
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-dark" />
                RAJUK Enlistment: {company.rajukEnlistmentNo}
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-dark" />
                100% BNBC 2020 Seismic & Fire Safety Compliance
              </li>
            </ul>
            <Link href="/about" className="inline-block pt-2">
              <Button variant="outline">Our Credentials & Story</Button>
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-sm border border-stone-border bg-white p-7"
                >
                  <Icon className="h-6 w-6 text-gold-dark" />
                  <p className="mt-5 font-editorial text-4xl font-normal text-obsidian">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs font-medium uppercase tracking-[0.16em] text-stone-text">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Private Consultation Banner */}
      <section className="bg-obsidian text-ivory">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">
              Private Concierge
            </p>
            <h2 className="font-editorial text-3xl font-normal">
              Arrange a Private Architectural Tour
            </h2>
            <p className="text-sm text-ivory/75">
              Connect with our senior investment advisors for floor plans, payment schedules, and bespoke site visits.
            </p>
          </div>
          <Link href="/contact">
            <Button variant="secondary" size="lg">
              Contact Our Concierge
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
