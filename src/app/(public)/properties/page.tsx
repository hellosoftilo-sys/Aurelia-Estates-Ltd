import Link from 'next/link';
import { PropertyCard } from '@/components/property/PropertyCard';
import { PropertyFilter } from '@/components/property/PropertyFilter';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  getProperties,
  getPropertyLocations,
} from '@/services/properties/properties.service';
import type { PropertyStatus, PropertyType } from '@/types';

export const dynamic = 'force-dynamic';

interface PropertiesPageProps {
  searchParams: Promise<{
    status?: string;
    type?: string;
    location?: string;
    search?: string;
    page?: string;
  }>;
}

export default async function PropertiesPage({ searchParams }: PropertiesPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  const validStatuses: PropertyStatus[] = ['ONGOING', 'UPCOMING', 'COMPLETED'];
  const validTypes: PropertyType[] = ['APARTMENT', 'PLOT', 'COMMERCIAL'];

  const status = validStatuses.includes(params.status as PropertyStatus)
    ? (params.status as PropertyStatus)
    : undefined;
  const type = validTypes.includes(params.type as PropertyType)
    ? (params.type as PropertyType)
    : undefined;

  const [result, locations] = await Promise.all([
    getProperties({
      page,
      limit: 12,
      status,
      type,
      location: params.location,
      search: params.search,
    }),
    getPropertyLocations(),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Portfolio"
        title="Architectural Residences & Commercial Spaces"
        subtitle="Filter across ongoing construction, upcoming pre-launch opportunities, and completed ready-to-occupy landmarks."
      />

      <PropertyFilter
        locations={locations}
        initialValues={{
          status: params.status,
          type: params.type,
          location: params.location,
          search: params.search,
        }}
      />

      <div className="flex items-center justify-between text-xs uppercase tracking-[0.16em] text-stone-text">
        <span>
          Showing {result.items.length} of {result.meta.total} projects
        </span>
      </div>

      {result.items.length === 0 ? (
        <EmptyState
          title="No Matching Properties Found"
          description="Try broadening your neighbourhood, property type, or status filters to explore all available developments."
          action={
            <Link href="/properties">
              <Button variant="outline">Reset All Filters</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {result.items.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      )}
    </div>
  );
}
