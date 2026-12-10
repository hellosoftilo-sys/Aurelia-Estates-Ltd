import { Award, Building2, CheckCircle2, Compass, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { Button } from '@/components/ui/Button';
import { getCompanyInfo } from '@/services/company/company.service';

export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  const company = await getCompanyInfo();

  const pillars = [
    {
      icon: ShieldCheck,
      title: 'RAJUK & BNBC Compliance',
      description: `Enlisted under ${company.rajukEnlistmentNo}, every Aurelia structure adheres strictly to BNBC 2020 seismic codes and approved architectural setbacks.`,
    },
    {
      icon: Award,
      title: 'REHAB Accredited Member',
      description: `Registered member (${company.rehabMembershipNo}) committed to transparent legal deeds, escrow clarity, and punctual project handovers.`,
    },
    {
      icon: Compass,
      title: 'Bespoke Architectural Craft',
      description:
        'We partner with leading structural engineers and interior studios to maximize daylight, cross-ventilation, and enduring material patina.',
    },
  ];

  return (
    <div className="space-y-20 pb-20">
      <section className="border-b border-stone-border bg-ivory-muted/70 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="About Aurelia Estates"
            title={company.tagline}
            subtitle={company.aboutSummary}
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-sm border border-stone-border bg-white p-6">
              <p className="font-editorial text-4xl text-obsidian">
                {company.yearsOfExperience}+
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-stone-text">
                Years of Excellence
              </p>
            </div>
            <div className="rounded-sm border border-stone-border bg-white p-6">
              <p className="font-editorial text-4xl text-obsidian">
                {company.completedProjects}+
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-stone-text">
                Completed Projects
              </p>
            </div>
            <div className="rounded-sm border border-stone-border bg-white p-6">
              <p className="font-editorial text-4xl text-obsidian">
                {company.ongoingProjects}
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-stone-text">
                Ongoing Landmarks
              </p>
            </div>
            <div className="rounded-sm border border-stone-border bg-white p-6">
              <p className="font-editorial text-4xl text-obsidian">
                {company.happyFamilies.toLocaleString('en-US')}+
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-stone-text">
                Resident Families
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-sm border border-stone-border bg-white p-8 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
              Our Mission
            </p>
            <h2 className="font-editorial text-2xl text-obsidian">
              Integrity in Every Square Foot
            </h2>
            <p className="text-sm leading-relaxed text-stone-text">{company.mission}</p>
          </div>
          <div className="rounded-sm border border-stone-border bg-white p-8 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
              Our Vision
            </p>
            <h2 className="font-editorial text-2xl text-obsidian">
              Shaping Dhaka’s Skyline
            </h2>
            <p className="text-sm leading-relaxed text-stone-text">{company.vision}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Credentials & Governance"
          title="REHAB & RAJUK Accreditations"
          subtitle="Verified statutory compliance and institutional governance at every phase of development."
        />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-sm border border-stone-border bg-white p-7 space-y-4"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-sm bg-ivory-muted text-gold-dark">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-editorial text-xl text-obsidian">{pillar.title}</h3>
                <p className="text-sm leading-relaxed text-stone-text">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-6 rounded-sm bg-obsidian p-8 text-ivory">
          <div className="flex items-start gap-4">
            <Building2 className="mt-1 h-7 w-7 text-gold-light" />
            <div>
              <h3 className="font-editorial text-2xl">Explore Our Active Developments</h3>
              <p className="mt-1 flex items-center gap-2 text-sm text-ivory/75">
                <CheckCircle2 className="h-4 w-4 text-gold-light" />
                Schedule a site visit or request project dossiers today.
              </p>
            </div>
          </div>
          <Link href="/properties">
            <Button variant="secondary" size="lg">
              View All Projects
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
