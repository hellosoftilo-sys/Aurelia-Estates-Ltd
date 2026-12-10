import { ArrowUpRight, Bath, BedDouble, MapPin, Maximize2, Star } from 'lucide-react';
import Link from 'next/link';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { STATUS_LABELS, TYPE_LABELS } from '@/lib/constants';
import { formatPricePerSqft, resolveAssetUrl } from '@/lib/formatters';
import type { Property, PropertyStatus } from '@/types';

const STATUS_BADGE_MAP: Record<PropertyStatus, BadgeVariant> = {
  ONGOING: 'amber',
  UPCOMING: 'gold',
  COMPLETED: 'emerald',
};

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const coverImage = resolveAssetUrl(
    property.exteriorImages[0] ?? property.interiorImages[0],
  );
  const priceDisplay = formatPricePerSqft(property.pricePerSqft, property.priceLabel);

  return (
    <Link
      href={`/properties/${property.slug}`}
      className="group flex flex-col overflow-hidden rounded-sm border border-stone-border bg-white transition-all duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-xl"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-obsidian">
        <img
          src={coverImage}
          alt={property.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-2">
          <Badge variant={STATUS_BADGE_MAP[property.status]}>
            {STATUS_LABELS[property.status]}
          </Badge>
          <Badge variant="dark" className="bg-obsidian/85 backdrop-blur-xs">
            {TYPE_LABELS[property.type]}
          </Badge>
        </div>
        {property.isFeatured ? (
          <span className="absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-sm bg-gold px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-obsidian">
            <Star className="h-3 w-3 fill-obsidian" />
            Featured
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.15em] text-gold-dark">
            <MapPin className="h-3.5 w-3.5" />
            <span>{property.location}</span>
          </div>
          <h3 className="font-editorial text-xl font-medium text-obsidian transition-colors group-hover:text-gold-dark">
            {property.title}
          </h3>
          <p className="line-clamp-2 text-sm leading-relaxed text-stone-text">
            {property.address}
          </p>
        </div>

        <div className="mt-6 space-y-4 border-t border-stone-border pt-4">
          <div className="flex flex-wrap items-center gap-4 text-xs text-stone-text">
            <span className="inline-flex items-center gap-1.5">
              <Maximize2 className="h-3.5 w-3.5 text-gold-dark" />
              {property.flatSize}
            </span>
            {property.bedrooms !== null ? (
              <span className="inline-flex items-center gap-1.5">
                <BedDouble className="h-3.5 w-3.5 text-gold-dark" />
                {property.bedrooms} Beds
              </span>
            ) : null}
            {property.bathrooms !== null ? (
              <span className="inline-flex items-center gap-1.5">
                <Bath className="h-3.5 w-3.5 text-gold-dark" />
                {property.bathrooms} Baths
              </span>
            ) : null}
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold tracking-wide text-obsidian">
              {priceDisplay}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-gold-dark">
              Explore
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
