import { PropertyCard } from '@/components/property/PropertyCard';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { TYPE_LABELS } from '@/lib/constants';
import type { Property } from '@/types';

interface RelatedPropertiesSectionProps {
  currentProperty: Property;
  properties: Property[];
}

export function RelatedPropertiesSection({
  currentProperty,
  properties,
}: RelatedPropertiesSectionProps) {
  if (properties.length === 0) return null;

  const categoryLabel = TYPE_LABELS[currentProperty.type];

  return (
    <section className="mt-14 border-t border-stone-border pt-12 pb-16 md:pb-6">
      <SectionHeader
        eyebrow="Curated Alternatives"
        title={`Similar ${categoryLabel}s & High-Match Developments`}
        subtitle={`Handpicked alternatives matched by category (${categoryLabel}), neighbourhood, and offering tier.`}
        actionHref={`/properties?type=${currentProperty.type}`}
        actionLabel={`View All ${categoryLabel}s`}
      />

      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {properties.slice(0, 3).map((item) => (
          <PropertyCard key={item.id} property={item} />
        ))}
      </div>
    </section>
  );
}
