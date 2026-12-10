import { ArrowLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PropertyDetailsWorkspace } from '@/components/property/PropertyDetailsWorkspace';
import { RelatedPropertiesSection } from '@/components/property/RelatedPropertiesSection';
import { getCompanyInfo } from '@/services/company/company.service';
import {
  getPropertyBySlug,
  getRelatedProperties,
} from '@/services/properties/properties.service';

export const dynamic = 'force-dynamic';

interface PropertyDetailsPageProps {
  params: Promise<{ slug: string }>;
}

export default async function PropertyDetailsPage({ params }: PropertyDetailsPageProps) {
  const { slug } = await params;
  const [property, company] = await Promise.all([
    getPropertyBySlug(slug),
    getCompanyInfo(),
  ]);

  if (!property) {
    notFound();
  }

  const relatedProperties = await getRelatedProperties(property);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <nav
        aria-label="Breadcrumb"
        className="mb-5 flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.15em] text-stone-text"
      >
        <Link
          href="/properties"
          className="inline-flex items-center gap-1.5 font-semibold text-obsidian transition-colors hover:text-gold-dark"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Portfolio
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-stone-text/60" />
        <Link
          href={`/properties?location=${encodeURIComponent(property.location)}`}
          className="hover:text-obsidian"
        >
          {property.location}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-stone-text/60" />
        <span className="truncate font-medium text-gold-dark">{property.title}</span>
      </nav>

      <PropertyDetailsWorkspace property={property} company={company} />

      <RelatedPropertiesSection
        currentProperty={property}
        properties={relatedProperties}
      />
    </div>
  );
}
